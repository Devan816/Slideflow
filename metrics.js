/**
 * Compute real Go-Back-N protocol metrics from simulation state.
 */
export function computeSimulationMetrics(state) {
  if (!state) {
    return {
      totalFrames: 0,
      framesSent: 0,
      originalSent: 0,
      framesReceived: 0,
      acksReceived: 0,
      acksGenerated: 0,
      framesLost: 0,
      acksLost: 0,
      retransmittedFrames: 0,
      outOfOrderRejected: 0,
      timeouts: 0,
      windowSlides: 0,
      efficiency: 0,
      successRate: 0,
      totalTimeSec: 0,
      currentWindowStart: 0,
      currentWindowEnd: 0,
      windowPositionLabel: '[0..0]',
    };
  }

  const { config, metrics, base, simTimeMs } = state;
  const totalTx = metrics.totalTransmissions;
  const ackedCount = state.frames.filter((f) => f.ackedAtSender).length;

  // Protocol Efficiency (Goodput / Total Transmissions)
  const efficiency = totalTx > 0 ? Number(((ackedCount / totalTx) * 100).toFixed(1)) : 0;

  // Frame Delivery Success Rate per transmission attempt
  const successRate =
    totalTx > 0
      ? Number((((totalTx - metrics.framesLost - metrics.outOfOrderRejected) / totalTx) * 100).toFixed(1))
      : 0;

  const winStart = Math.min(base, config.totalFrames);
  const winEnd = Math.min(config.totalFrames - 1, base + config.windowSize - 1);
  const windowPositionLabel =
    base >= config.totalFrames ? 'Completed' : `[${winStart}..${Math.max(winStart, winEnd)}]`;

  return {
    totalFrames: config.totalFrames,
    framesSent: totalTx,
    originalSent: metrics.originalFramesSent,
    framesReceived: metrics.framesDeliveredInOrder,
    ackedCount,
    acksReceived: metrics.acksReceived,
    acksGenerated: metrics.acksGenerated,
    framesLost: metrics.framesLost,
    acksLost: metrics.acksLost,
    retransmittedFrames: metrics.retransmittedFramesSent,
    outOfOrderRejected: metrics.outOfOrderRejected,
    timeouts: metrics.timeouts,
    windowSlides: metrics.windowSlides,
    efficiency,
    successRate: Math.max(0, successRate),
    totalTimeSec: Number((simTimeMs / 1000).toFixed(2)),
    currentWindowStart: winStart,
    currentWindowEnd: winEnd,
    windowPositionLabel,
  };
}
