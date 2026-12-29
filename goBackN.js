/**
 * Pure Go-Back-N ARQ Protocol State & Transition Logic.
 * Implements real Sliding Window, Cumulative ACKs, In-Order Receiver Verification,
 * Oldest-Unacknowledged-Frame Timer, Timeout, and Go-Back-N Retransmission.
 */

export const FRAME_STATUS = {
  WAITING: 'waiting', // Grey
  TRANSMITTING: 'transmitting', // Blue
  UNACKED: 'unacked', // Orange (Waiting for ACK)
  ACKED: 'acked', // Green (Successfully received & ACKed)
  LOST: 'lost', // Red (Lost frame)
  RETRANSMITTED: 'retransmitted', // Purple (Retransmitted frame)
};

export const TX_SERIALIZATION_GAP_MS = 240; // Spacing between pipelined frames leaving sender

/**
 * Validate and sanitize simulator configuration.
 */
export function sanitizeConfig(rawConfig) {
  const totalFrames = Math.max(2, Math.min(30, Number(rawConfig.totalFrames) || 10));
  const windowSize = Math.max(1, Math.min(totalFrames, Math.min(12, Number(rawConfig.windowSize) || 4)));
  const frameDelay = Math.max(300, Math.min(5000, Number(rawConfig.frameDelay) || 1200));
  const ackDelay = Math.max(300, Math.min(5000, Number(rawConfig.ackDelay) || 1000));
  const minTimeout = Math.max(800, Math.round((frameDelay + ackDelay) * 0.75));
  const timeoutDuration = Math.max(minTimeout, Math.min(12000, Number(rawConfig.timeoutDuration) || 3200));
  const lossMode = ['none', 'manual', 'random'].includes(rawConfig.lossMode)
    ? rawConfig.lossMode
    : 'none';
  const lossProbability = Math.max(0, Math.min(75, Number(rawConfig.lossProbability) || 0));
  const manualLossFrames = Array.isArray(rawConfig.manualLossFrames)
    ? [...new Set(rawConfig.manualLossFrames.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < totalFrames))]
    : [];
  const ackLossEnabled = Boolean(rawConfig.ackLossEnabled);
  const ackLossNumbers = Array.isArray(rawConfig.ackLossNumbers)
    ? [...new Set(rawConfig.ackLossNumbers.map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= totalFrames))]
    : [];
  const simulationMode = rawConfig.simulationMode === 'manual' ? 'manual' : 'auto';

  return {
    totalFrames,
    windowSize,
    frameDelay,
    ackDelay,
    timeoutDuration,
    lossMode,
    lossProbability,
    manualLossFrames,
    ackLossEnabled,
    ackLossNumbers,
    simulationMode,
  };
}

/**
 * Deterministic PRNG for repeatable scenarios or headless runs when needed.
 */
export function createSeededRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Create the initial Go-Back-N simulation state.
 */
export function createInitialGBNState(rawConfig) {
  const config = sanitizeConfig(rawConfig);

  const frames = Array.from({ length: config.totalFrames }, (_, seq) => ({
    seq,
    status: FRAME_STATUS.WAITING,
    attempts: 0,
    retransmissions: 0,
    receivedAtReceiver: false,
    ackedAtSender: false,
    lastSentAt: null,
    ackedAt: null,
  }));

  return {
    config,
    simTimeMs: 0,
    status: 'idle', // 'idle' | 'running' | 'paused' | 'completed'
    completed: false,

    // Sender protocol state
    base: 0,
    nextSeqNum: 0,
    retransmitEndSeq: 0, // Tracks frames currently queued for retransmission (> nextSeqNum)
    txCooldownMs: 0,
    timerActive: false,
    timerElapsedMs: 0,

    // Receiver protocol state
    expectedSeqNum: 0,
    receiverStatus: 'Listening for Frame 0',
    receiverStateType: 'idle', // 'idle' | 'accepted' | 'rejected' | 'complete'
    receivedFrames: [], // Array of sequence numbers accepted in order
    outOfOrderFrames: [], // History of rejected out-of-order/duplicate frames { seq, expected, timeMs }

    // Channel in-flight items
    inFlightFrames: [],
    inFlightAcks: [],
    recentChannelEffects: [], // Visual flashes for lost packets / timeouts
    nextPacketId: 1,
    nextLogId: 1,

    // Frame & loss tracking
    frames,
    manualLossesTriggered: {}, // { [seq]: true } so manual frame loss triggers deterministically on 1st tx
    ackLossesTriggered: {},

    // Metrics counters
    metrics: {
      originalFramesSent: 0,
      retransmittedFramesSent: 0,
      totalTransmissions: 0,
      framesDeliveredInOrder: 0,
      framesLost: 0,
      acksLost: 0,
      outOfOrderRejected: 0,
      acksGenerated: 0,
      acksReceived: 0,
      duplicateAcksReceived: 0,
      timeouts: 0,
      windowSlides: 0,
    },

    // Time-series snapshot history for charts
    timeline: [
      {
        timeSec: 0,
        sent: 0,
        acked: 0,
        retransmitted: 0,
        lost: 0,
        base: 0,
      },
    ],
    lastTimelineSampleMs: 0,

    // Event log
    logs: [
      {
        id: 0,
        timeMs: 0,
        type: 'INFO',
        message: `Initialized Go-Back-N ARQ (Frames: ${config.totalFrames}, Window N=${config.windowSize}, Timeout: ${config.timeoutDuration}ms).`,
      },
    ],
  };
}

function appendLog(state, type, message) {
  const id = state.nextLogId++;
  state.logs.push({
    id,
    timeMs: state.simTimeMs,
    type,
    message,
  });
}

function shouldLoseFrame(state, seq, attempt, rng) {
  const { lossMode, lossProbability, manualLossFrames } = state.config;
  if (lossMode === 'manual') {
    if (manualLossFrames.includes(seq) && !state.manualLossesTriggered[seq]) {
      state.manualLossesTriggered[seq] = true;
      return true;
    }
    return false;
  }
  if (lossMode === 'random') {
    // Safety cap at 6 consecutive losses on the same frame so random mode never deadlocks
    if (attempt > 6) return false;
    return rng() * 100 < lossProbability;
  }
  return false;
}

function shouldLoseAck(state, ackNum) {
  const { ackLossEnabled, ackLossNumbers } = state.config;
  if (!ackLossEnabled) return false;
  if (ackLossNumbers.includes(ackNum) && !state.ackLossesTriggered[ackNum]) {
    state.ackLossesTriggered[ackNum] = true;
    return true;
  }
  return false;
}

/**
 * Transmit one frame at `state.nextSeqNum` if window permits.
 * Returns true if a frame was transmitted.
 */
export function transmitNextFrame(state, rng = Math.random) {
  const { totalFrames, windowSize, frameDelay } = state.config;
  if (state.completed) return false;
  if (state.nextSeqNum >= totalFrames) return false;
  if (state.nextSeqNum >= state.base + windowSize) return false;

  const seq = state.nextSeqNum;
  const frame = state.frames[seq];
  const isRetransmit = frame.attempts > 0 || seq < state.retransmitEndSeq;

  frame.attempts += 1;
  frame.lastSentAt = state.simTimeMs;

  if (isRetransmit) {
    frame.retransmissions += 1;
    frame.status = FRAME_STATUS.RETRANSMITTED;
    state.metrics.retransmittedFramesSent += 1;
  } else {
    frame.status = FRAME_STATUS.TRANSMITTING;
    state.metrics.originalFramesSent += 1;
  }
  state.metrics.totalTransmissions += 1;

  const willLose = shouldLoseFrame(state, seq, frame.attempts, rng);
  const dropProgress = willLose ? 0.48 + (seq % 3) * 0.04 : null;

  const packet = {
    id: state.nextPacketId++,
    seq,
    attempt: frame.attempts,
    isRetransmit,
    sentAtMs: state.simTimeMs,
    durationMs: frameDelay,
    progress: 0,
    willLose,
    dropProgress,
    dropped: false,
  };

  state.inFlightFrames.push(packet);
  state.nextSeqNum += 1;
  state.txCooldownMs = TX_SERIALIZATION_GAP_MS;

  // Start sender timer if it wasn't running (oldest unacked frame = base)
  if (!state.timerActive) {
    state.timerActive = true;
    state.timerElapsedMs = 0;
  }

  appendLog(
    state,
    isRetransmit ? 'RETRANSMIT' : 'TRANSMIT',
    isRetransmit
      ? `Frame ${seq} retransmitted (Attempt #${frame.attempts}).`
      : `Frame ${seq} transmitted (Window [${state.base}..${Math.min(
          totalFrames - 1,
          state.base + windowSize - 1
        )}]).`
  );

  return true;
}

/**
 * Sample timeline metrics every 250ms or on completion.
 */
function sampleTimeline(state, force = false) {
  if (!force && state.simTimeMs - state.lastTimelineSampleMs < 250) return;
  state.lastTimelineSampleMs = state.simTimeMs;
  state.timeline.push({
    timeSec: Number((state.simTimeMs / 1000).toFixed(2)),
    sent: state.metrics.totalTransmissions,
    acked: state.metrics.framesDeliveredInOrder,
    retransmitted: state.metrics.retransmittedFramesSent,
    lost: state.metrics.framesLost,
    base: state.base,
  });
}

/**
 * Advance Go-Back-N simulation by `dtMs` milliseconds.
 * `allowAutoTx` is false during manual stepping unless triggered via `transmitNextFrame`.
 */
export function advanceGBNState(state, dtMs, { allowAutoTx = true, rng = Math.random } = {}) {
  if (state.completed || dtMs <= 0) return state;

  // Deep-enough clone for clean immutable React state updates
  const next = structuredClone(state);
  next.simTimeMs += dtMs;

  // Clear expired visual effects (>700ms old)
  next.recentChannelEffects = next.recentChannelEffects.filter(
    (ef) => next.simTimeMs - ef.createdAtMs < 850
  );

  // 1. Update serialization cooldown & auto-send frames inside window
  if (next.txCooldownMs > 0) {
    next.txCooldownMs = Math.max(0, next.txCooldownMs - dtMs);
  }

  if (allowAutoTx && next.txCooldownMs === 0) {
    transmitNextFrame(next, rng);
  }

  // 2. Advance in-flight DATA frames (Sender -> Receiver)
  const remainingFrames = [];
  for (const pkt of next.inFlightFrames) {
    const newProgress = Math.min(1, pkt.progress + dtMs / pkt.durationMs);
    pkt.progress = newProgress;

    // Check mid-channel frame loss
    if (pkt.willLose && !pkt.dropped && newProgress >= pkt.dropProgress) {
      pkt.dropped = true;
      const frame = next.frames[pkt.seq];
      // Only mark frame lost visually if it hasn't already been acked
      if (frame && frame.status !== FRAME_STATUS.ACKED) {
        frame.status = FRAME_STATUS.LOST;
      }
      next.metrics.framesLost += 1;
      next.recentChannelEffects.push({
        id: `drop-${pkt.id}`,
        type: 'frame-lost',
        label: `Frame ${pkt.seq} Lost`,
        progress: pkt.dropProgress,
        createdAtMs: next.simTimeMs,
      });
      appendLog(next, 'DROPPED', `Frame ${pkt.seq} lost in channel (Attempt #${pkt.attempt}).`);
      continue; // Remove from channel
    }

    // Check arrival at Receiver
    if (newProgress >= 1) {
      handleFrameArrivalAtReceiver(next, pkt);
      continue;
    }

    remainingFrames.push(pkt);
  }
  next.inFlightFrames = remainingFrames;

  // 3. Advance in-flight ACKs (Receiver -> Sender)
  const remainingAcks = [];
  for (const ack of next.inFlightAcks) {
    const newProgress = Math.min(1, ack.progress + dtMs / ack.durationMs);
    ack.progress = newProgress;

    if (ack.willLose && !ack.dropped && newProgress >= ack.dropProgress) {
      ack.dropped = true;
      next.metrics.acksLost += 1;
      next.recentChannelEffects.push({
        id: `ackdrop-${ack.id}`,
        type: 'ack-lost',
        label: `ACK ${ack.ackNum} Lost`,
        progress: ack.dropProgress,
        createdAtMs: next.simTimeMs,
      });
      appendLog(next, 'DROPPED', `ACK ${ack.ackNum} lost in return channel.`);
      continue;
    }

    if (newProgress >= 1) {
      handleAckArrivalAtSender(next, ack);
      continue;
    }

    remainingAcks.push(ack);
  }
  next.inFlightAcks = remainingAcks;

  // 4. Advance Sender Retransmission Timer for oldest unacknowledged frame (`base`)
  if (next.timerActive && !next.completed && next.base < next.nextSeqNum) {
    next.timerElapsedMs += dtMs;
    if (next.timerElapsedMs >= next.config.timeoutDuration) {
      handleSenderTimeout(next);
    }
  } else if (next.base >= next.nextSeqNum) {
    next.timerActive = false;
    next.timerElapsedMs = 0;
  }

  // 5. Check completion
  if (next.base >= next.config.totalFrames && !next.completed) {
    next.completed = true;
    next.status = 'completed';
    next.timerActive = false;
    next.timerElapsedMs = 0;
    next.receiverStatus = `All ${next.config.totalFrames} frames received`;
    next.receiverStateType = 'complete';
    appendLog(
      next,
      'COMPLETE',
      `Transmission complete! All ${next.config.totalFrames} frames delivered and acknowledged in ${(
        next.simTimeMs / 1000
      ).toFixed(2)}s.`
    );
    sampleTimeline(next, true);
  } else {
    sampleTimeline(next, false);
  }

  return next;
}

function handleFrameArrivalAtReceiver(state, pkt) {
  const { seq } = pkt;
  const frame = state.frames[seq];

  if (seq === state.expectedSeqNum) {
    // In-order frame accepted
    frame.receivedAtReceiver = true;
    if (!frame.ackedAtSender) {
      // Waiting for ACK to arrive back at Sender (keep Purple if retransmitted so student can distinguish!)
      frame.status = pkt.isRetransmit ? FRAME_STATUS.RETRANSMITTED : FRAME_STATUS.UNACKED;
    }
    state.receivedFrames.push(seq);
    state.expectedSeqNum += 1;
    state.metrics.framesDeliveredInOrder += 1;

    const ackNum = state.expectedSeqNum; // Cumulative ACK requesting next expected seq
    state.receiverStatus = `Received Frame ${seq} → Expecting ${ackNum}`;
    state.receiverStateType = 'accepted';

    appendLog(state, 'RECEIVED', `Receiver accepted Frame ${seq} in order.`);

    // Generate cumulative ACK
    const willLoseAck = shouldLoseAck(state, ackNum);
    state.inFlightAcks.push({
      id: state.nextPacketId++,
      ackNum,
      forSeq: seq,
      sentAtMs: state.simTimeMs,
      durationMs: state.config.ackDelay,
      progress: 0,
      willLose: willLoseAck,
      dropProgress: willLoseAck ? 0.5 : null,
      dropped: false,
    });
    state.metrics.acksGenerated += 1;

    appendLog(state, 'ACK_GEN', `ACK ${ackNum} generated (cumulative up to Frame ${seq}).`);
  } else {
    // Out-of-order or duplicate frame rejected in Go-Back-N
    state.metrics.outOfOrderRejected += 1;
    state.outOfOrderFrames.push({
      seq,
      expected: state.expectedSeqNum,
      timeMs: state.simTimeMs,
    });

    if (frame && !frame.ackedAtSender && frame.status === FRAME_STATUS.TRANSMITTING) {
      frame.status = FRAME_STATUS.UNACKED;
    }

    state.receiverStatus = `Rejected Frame ${seq} (Expected ${state.expectedSeqNum})`;
    state.receiverStateType = 'rejected';

    appendLog(
      state,
      'OUT_OF_ORDER',
      `Receiver discarded out-of-order Frame ${seq} (expecting Frame ${state.expectedSeqNum}).`
    );

    // Send duplicate cumulative ACK for expectedSeqNum if at least Frame 0 was received
    if (state.expectedSeqNum > 0) {
      const ackNum = state.expectedSeqNum;
      state.inFlightAcks.push({
        id: state.nextPacketId++,
        ackNum,
        forSeq: seq,
        isDuplicate: true,
        sentAtMs: state.simTimeMs,
        durationMs: state.config.ackDelay,
        progress: 0,
        willLose: false,
        dropProgress: null,
        dropped: false,
      });
      state.metrics.acksGenerated += 1;
      appendLog(state, 'ACK_GEN', `Duplicate ACK ${ackNum} generated by receiver.`);
    }
  }
}

function handleAckArrivalAtSender(state, ack) {
  const { ackNum } = ack;
  state.metrics.acksReceived += 1;

  if (ackNum > state.base) {
    const oldBase = state.base;
    for (let i = oldBase; i < ackNum && i < state.config.totalFrames; i++) {
      state.frames[i].status = FRAME_STATUS.ACKED;
      state.frames[i].ackedAtSender = true;
      state.frames[i].ackedAt = state.simTimeMs;
    }
    state.base = Math.min(ackNum, state.config.totalFrames);
    if (state.nextSeqNum < state.base) {
      state.nextSeqNum = state.base;
    }
    state.metrics.windowSlides += 1;

    // Update timer for new base
    if (state.base === state.nextSeqNum) {
      state.timerActive = false;
      state.timerElapsedMs = 0;
    } else {
      state.timerActive = true;
      state.timerElapsedMs = 0;
    }

    appendLog(state, 'ACK_RECV', `ACK ${ackNum} received at Sender.`);
    if (state.base < state.config.totalFrames) {
      const winEnd = Math.min(state.config.totalFrames - 1, state.base + state.config.windowSize - 1);
      appendLog(
        state,
        'WINDOW_SLIDE',
        `Sender window slid forward: [${oldBase}..] → [${state.base}..${winEnd}].`
      );
    }
  } else {
    state.metrics.duplicateAcksReceived += 1;
    appendLog(
      state,
      'ACK_RECV',
      `Duplicate ACK ${ackNum} received (base already at ${state.base}; window unchanged).`
    );
  }
}

function handleSenderTimeout(state) {
  state.metrics.timeouts += 1;
  const oldNext = state.nextSeqNum;
  const count = Math.max(0, oldNext - state.base);

  state.retransmitEndSeq = Math.max(state.retransmitEndSeq, oldNext);
  state.nextSeqNum = state.base;
  state.txCooldownMs = 0;
  state.timerActive = true;
  state.timerElapsedMs = 0;

  // Mark outstanding frames in [base .. oldNext - 1] to clearly reflect impending retransmission
  for (let i = state.base; i < oldNext; i++) {
    if (state.frames[i].status !== FRAME_STATUS.ACKED && state.frames[i].status !== FRAME_STATUS.LOST) {
      state.frames[i].status = FRAME_STATUS.UNACKED;
    }
  }

  state.recentChannelEffects.push({
    id: `timeout-${state.simTimeMs}`,
    type: 'timeout',
    label: `Timeout on Frame ${state.base}`,
    progress: 0.08,
    createdAtMs: state.simTimeMs,
  });

  const endSeq = oldNext - 1;
  const rangeText = count > 1 ? `Frames ${state.base}..${endSeq}` : `Frame ${state.base}`;
  appendLog(
    state,
    'TIMEOUT',
    `Timeout occurred waiting for Frame ${state.base}! Triggering Go-Back-N retransmission for ${rangeText}.`
  );
}

/**
 * Manually trigger loss on an in-flight packet (interactive user click on a packet!).
 */
export function manuallyDropPacket(state, packetId) {
  const next = structuredClone(state);
  const framePkt = next.inFlightFrames.find((p) => p.id === packetId);
  if (framePkt) {
    next.inFlightFrames = next.inFlightFrames.filter((p) => p.id !== packetId);
    const frame = next.frames[framePkt.seq];
    if (frame && frame.status !== FRAME_STATUS.ACKED) {
      frame.status = FRAME_STATUS.LOST;
    }
    next.metrics.framesLost += 1;
    next.recentChannelEffects.push({
      id: `manual-drop-${packetId}`,
      type: 'frame-lost',
      label: `Frame ${framePkt.seq} Dropped`,
      progress: framePkt.progress,
      createdAtMs: next.simTimeMs,
    });
    appendLog(
      next,
      'DROPPED',
      `User manually dropped Frame ${framePkt.seq} in transit (Attempt #${framePkt.attempt}).`
    );
    return next;
  }

  const ackPkt = next.inFlightAcks.find((a) => a.id === packetId);
  if (ackPkt) {
    next.inFlightAcks = next.inFlightAcks.filter((a) => a.id !== packetId);
    next.metrics.acksLost += 1;
    next.recentChannelEffects.push({
      id: `manual-ackdrop-${packetId}`,
      type: 'ack-lost',
      label: `ACK ${ackPkt.ackNum} Dropped`,
      progress: ackPkt.progress,
      createdAtMs: next.simTimeMs,
    });
    appendLog(next, 'DROPPED', `User manually dropped ACK ${ackPkt.ackNum} in transit.`);
  }
  return next;
}
