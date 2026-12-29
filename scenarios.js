/**
 * Predefined simulation scenarios for SLIDEFLOW Go-Back-N ARQ Simulator.
 */

export const DEFAULT_CONFIG = {
  totalFrames: 10,
  windowSize: 4,
  frameDelay: 1200, // ms
  ackDelay: 1000, // ms
  timeoutDuration: 3200, // ms
  lossMode: 'manual', // 'none' | 'manual' | 'random'
  lossProbability: 20, // %
  manualLossFrames: [3],
  ackLossEnabled: false,
  ackLossNumbers: [],
  simulationMode: 'auto', // 'auto' | 'manual'
};

export const SIMULATION_SCENARIOS = [
  {
    id: 'normal',
    name: 'Normal Transmission',
    badge: 'No Errors',
    color: 'emerald',
    description:
      'Error-free transmission where all frames arrive in order and cumulative ACKs smoothly slide the sender window.',
    config: {
      totalFrames: 10,
      windowSize: 4,
      frameDelay: 1100,
      ackDelay: 900,
      timeoutDuration: 3200,
      lossMode: 'none',
      lossProbability: 0,
      manualLossFrames: [],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'single-loss',
    name: 'Frame Loss',
    badge: 'Single Error',
    color: 'rose',
    description:
      'Frame 2 is lost in transit. Receiver discards out-of-order Frames 3 & 4, and Sender retransmits from Frame 2 after timeout.',
    config: {
      totalFrames: 10,
      windowSize: 4,
      frameDelay: 1100,
      ackDelay: 900,
      timeoutDuration: 3000,
      lossMode: 'manual',
      lossProbability: 0,
      manualLossFrames: [2],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'multi-loss',
    name: 'Multiple Frame Loss',
    badge: 'Random 25%',
    color: 'amber',
    description:
      'Simulates an unreliable noisy channel with 25% random frame loss probability causing multiple timeouts and Go-Back-N recoveries.',
    config: {
      totalFrames: 12,
      windowSize: 4,
      frameDelay: 1000,
      ackDelay: 850,
      timeoutDuration: 2800,
      lossMode: 'random',
      lossProbability: 25,
      manualLossFrames: [],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'timeout-retransmit',
    name: 'Timeout & Retransmission',
    badge: 'Timer Focus',
    color: 'purple',
    description:
      'Demonstrates the sender timer expiring on lost Frame 1 and Frame 4, triggering full window Go-Back-N retransmission.',
    config: {
      totalFrames: 9,
      windowSize: 3,
      frameDelay: 1200,
      ackDelay: 1000,
      timeoutDuration: 2600,
      lossMode: 'manual',
      lossProbability: 0,
      manualLossFrames: [1, 4],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'small-window',
    name: 'Small Window Size',
    badge: 'N = 2',
    color: 'cyan',
    description:
      'Uses a narrow sliding window (N = 2), limiting pipelining and requiring more round trips to deliver all frames.',
    config: {
      totalFrames: 10,
      windowSize: 2,
      frameDelay: 1000,
      ackDelay: 900,
      timeoutDuration: 3000,
      lossMode: 'manual',
      lossProbability: 0,
      manualLossFrames: [3],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'large-window',
    name: 'Large Window Size',
    badge: 'N = 6',
    color: 'blue',
    description:
      'High pipelining throughput (N = 6). Observe high link utilization—and how costly a single loss (Frame 2) becomes in Go-Back-N!',
    config: {
      totalFrames: 12,
      windowSize: 6,
      frameDelay: 1100,
      ackDelay: 900,
      timeoutDuration: 3200,
      lossMode: 'manual',
      lossProbability: 0,
      manualLossFrames: [2],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
  {
    id: 'high-delay',
    name: 'High Network Delay',
    badge: 'Long RTT',
    color: 'indigo',
    description:
      'Simulates a high-latency WAN/satellite link (2200ms propagation delay) with proportionally tuned timeout duration.',
    config: {
      totalFrames: 8,
      windowSize: 4,
      frameDelay: 2200,
      ackDelay: 1800,
      timeoutDuration: 5200,
      lossMode: 'manual',
      lossProbability: 0,
      manualLossFrames: [2],
      ackLossEnabled: false,
      ackLossNumbers: [],
      simulationMode: 'auto',
    },
  },
];
