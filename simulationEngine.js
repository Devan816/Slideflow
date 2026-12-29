import { createInitialGBNState, advanceGBNState, createSeededRng } from './goBackN.js';

/**
 * Runs a complete Go-Back-N ARQ simulation synchronously (headless)
 * for baseline comparisons and window-size performance sweeps.
 */
export function runHeadlessGBN(config, seed = 101) {
  let state = createInitialGBNState({ ...config, simulationMode: 'auto' });
  state.status = 'running';
  const rng = createSeededRng(seed);
  const dt = 50;
  const maxSteps = 4000; // 200 seconds simulated cap

  for (let step = 0; step < maxSteps && !state.completed; step++) {
    state = advanceGBNState(state, dt, { allowAutoTx: true, rng });
  }

  return state;
}

/**
 * Compares the current configuration (with errors) against an identical error-free baseline.
 */
export function runErrorComparison(config) {
  const withErrors = runHeadlessGBN(config, 42);
  const withoutErrors = runHeadlessGBN(
    {
      ...config,
      lossMode: 'none',
      lossProbability: 0,
      manualLossFrames: [],
      ackLossEnabled: false,
    },
    42
  );

  return { withErrors, withoutErrors };
}

/**
 * Sweeps window sizes 1..min(8, totalFrames) using real Go-Back-N engine
 * to produce genuine performance comparison data.
 */
export function compareWindowSizes(baseConfig) {
  const maxW = Math.min(8, Math.max(4, baseConfig.totalFrames));
  const results = [];

  for (let w = 1; w <= maxW; w++) {
    const sim = runHeadlessGBN({ ...baseConfig, windowSize: w }, 77);
    const totalTx = sim.metrics.totalTransmissions;
    const delivered = sim.metrics.framesDeliveredInOrder;
    const efficiency = totalTx > 0 ? Number(((delivered / totalTx) * 100).toFixed(1)) : 0;
    const throughputFps =
      sim.simTimeMs > 0 ? Number(((delivered / sim.simTimeMs) * 1000).toFixed(2)) : 0;

    results.push({
      windowSize: `N=${w}`,
      N: w,
      efficiency,
      totalTransmissions: totalTx,
      retransmissions: sim.metrics.retransmittedFramesSent,
      timeouts: sim.metrics.timeouts,
      durationSec: Number((sim.simTimeMs / 1000).toFixed(2)),
      throughputFps,
    });
  }

  return results;
}
