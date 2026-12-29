import { useState, useEffect, useRef, useCallback } from 'react';
import {
  createInitialGBNState,
  advanceGBNState,
  transmitNextFrame,
  manuallyDropPacket,
  sanitizeConfig,
} from '../logic/goBackN';
import { DEFAULT_CONFIG } from '../logic/scenarios';
import { computeSimulationMetrics } from '../logic/metrics';

const HISTORY_STORAGE_KEY = 'slideflow_sim_history_v1';
const BASE_TICK_REAL_MS = 40; // Smooth 25 FPS engine tick
const BASE_SIM_STEP_MS = 40; // At 1x speed, 1s real = 1s simulated

function loadSavedHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSimulation() {
  const [config, setConfig] = useState(() => sanitizeConfig(DEFAULT_CONFIG));
  const [simState, setSimState] = useState(() => createInitialGBNState(DEFAULT_CONFIG));
  const [speed, setSpeed] = useState(1);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [activeScenarioId, setActiveScenarioId] = useState('single-loss');
  const [history, setHistory] = useState(loadSavedHistory);

  const timerRef = useRef(null);
  const recordedCompletionRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Save completed run to history once per run
  useEffect(() => {
    if (simState.completed && !recordedCompletionRef.current) {
      recordedCompletionRef.current = true;
      clearTimer();

      const m = computeSimulationMetrics(simState);
      const entry = {
        id: `run-${Date.now()}`,
        timestamp: new Date().toISOString(),
        scenarioId: activeScenarioId || 'custom',
        totalFrames: config.totalFrames,
        windowSize: config.windowSize,
        lossMode: config.lossMode,
        lossProbability: config.lossProbability,
        framesSent: m.framesSent,
        retransmissions: m.retransmittedFrames,
        framesLost: m.framesLost,
        timeouts: m.timeouts,
        efficiency: m.efficiency,
        durationSec: m.totalTimeSec,
      };

      setHistory((prev) => {
        const updated = [entry, ...prev].slice(0, 20);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage quota errors
        }
        return updated;
      });
    }
  }, [simState, activeScenarioId, config, clearTimer]);

  // Single simulation loop interval when status === 'running'
  useEffect(() => {
    clearTimer();
    if (simState.status !== 'running' || simState.completed) {
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setSimState((prev) => {
        if (prev.status !== 'running' || prev.completed) return prev;
        const allowAutoTx = prev.config.simulationMode === 'auto' || isAutoPlay;
        const dtMs = Math.round(BASE_SIM_STEP_MS * speed);
        return advanceGBNState(prev, dtMs, { allowAutoTx });
      });
    }, BASE_TICK_REAL_MS);

    return clearTimer;
  }, [simState.status, simState.completed, speed, isAutoPlay, clearTimer]);

  const start = useCallback(() => {
    setSimState((prev) => {
      if (prev.completed) {
        recordedCompletionRef.current = false;
        const fresh = createInitialGBNState(config);
        fresh.status = 'running';
        return fresh;
      }
      return { ...prev, status: 'running' };
    });
  }, [config]);

  const pause = useCallback(() => {
    clearTimer();
    setSimState((prev) => (prev.status === 'running' ? { ...prev, status: 'paused' } : prev));
  }, [clearTimer]);

  const resume = useCallback(() => {
    setSimState((prev) =>
      prev.status === 'paused' && !prev.completed ? { ...prev, status: 'running' } : prev
    );
  }, []);

  const reset = useCallback(
    (overrideConfig = null) => {
      clearTimer();
      recordedCompletionRef.current = false;
      const targetCfg = sanitizeConfig(overrideConfig || config);
      if (overrideConfig) {
        setConfig(targetCfg);
      }
      setSimState(createInitialGBNState(targetCfg));
    },
    [clearTimer, config]
  );

  const updateConfig = useCallback(
    (patch) => {
      const nextCfg = sanitizeConfig({ ...config, ...patch });
      setConfig(nextCfg);
      setActiveScenarioId('custom');
      clearTimer();
      recordedCompletionRef.current = false;
      setSimState(createInitialGBNState(nextCfg));
    },
    [config, clearTimer]
  );

  const applyScenario = useCallback(
    (scenario, autoStart = false) => {
      clearTimer();
      recordedCompletionRef.current = false;
      const nextCfg = sanitizeConfig(scenario.config);
      setConfig(nextCfg);
      setActiveScenarioId(scenario.id);
      const fresh = createInitialGBNState(nextCfg);
      if (autoStart) {
        fresh.status = 'running';
        setIsAutoPlay(true);
      }
      setSimState(fresh);
    },
    [clearTimer]
  );

  const stepForward = useCallback(() => {
    clearTimer();
    setSimState((prev) => {
      if (prev.completed) return prev;
      const pausedPrev = prev.status === 'running' ? { ...prev, status: 'paused' } : prev;
      const allowAutoTx = pausedPrev.config.simulationMode === 'auto';
      const next = advanceGBNState(pausedPrev, 220, { allowAutoTx });
      if (!next.completed && next.status === 'idle') {
        next.status = 'paused';
      }
      return next;
    });
  }, [clearTimer]);

  const nextFrame = useCallback(() => {
    setSimState((prev) => {
      if (prev.completed) return prev;
      const cloned = structuredClone(prev);
      if (cloned.status === 'idle') {
        cloned.status = 'paused';
      }
      const sent = transmitNextFrame(cloned);
      if (!sent) {
        // If window is full or all frames sent, advance slightly so channel progresses
        return advanceGBNState(cloned, 200, { allowAutoTx: false });
      }
      return cloned;
    });
  }, []);

  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlay((prevAuto) => {
      const nextAuto = !prevAuto;
      setSimState((prev) => {
        if (prev.completed) return prev;
        if (nextAuto) {
          return {
            ...prev,
            config: { ...prev.config, simulationMode: 'auto' },
            status: 'running',
          };
        }
        return {
          ...prev,
          status: prev.status === 'running' ? 'paused' : prev.status,
        };
      });
      return nextAuto;
    });
  }, []);

  const dropInFlightPacket = useCallback((packetId) => {
    setSimState((prev) => manuallyDropPacket(prev, packetId));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const clearLogs = useCallback(() => {
    setSimState((prev) => ({
      ...prev,
      logs: [
        {
          id: prev.nextLogId,
          timeMs: prev.simTimeMs,
          type: 'INFO',
          message: 'Event log cleared by user.',
        },
      ],
      nextLogId: prev.nextLogId + 1,
    }));
  }, []);

  return {
    config,
    simState,
    speed,
    setSpeed,
    isAutoPlay,
    activeScenarioId,
    history,
    start,
    pause,
    resume,
    reset,
    stepForward,
    nextFrame,
    toggleAutoPlay,
    updateConfig,
    applyScenario,
    dropInFlightPacket,
    clearHistory,
    clearLogs,
  };
}
