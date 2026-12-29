import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Send,
  Zap,
  Sliders,
  AlertOctagon,
  GitCompare,
  Maximize2,
  Minimize2,
  CheckCircle2,
  FileText,
  BarChart3,
  Repeat,
} from 'lucide-react';
import Sender from '../components/Sender';
import Receiver from '../components/Receiver';
import NetworkChannel from '../components/NetworkChannel';
import EventLog from '../components/EventLog';
import TooltipInfo from '../components/TooltipInfo';
import { SIMULATION_SCENARIOS } from '../logic/scenarios';
import { computeSimulationMetrics } from '../logic/metrics';
import { runErrorComparison } from '../logic/simulationEngine';
import { exportSimulationPDF } from '../logic/exportUtils';

const SPEEDS = [0.25, 0.5, 1, 1.5, 2, 4];

export default function Simulator({
  sim,
  isFullscreen,
  onToggleFullscreen,
  onNavigate,
}) {
  const {
    config,
    simState,
    speed,
    setSpeed,
    isAutoPlay,
    activeScenarioId,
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
    clearLogs,
  } = sim;

  const [showCompare, setShowCompare] = useState(false);
  const metrics = useMemo(() => computeSimulationMetrics(simState), [simState]);

  const errorComparison = useMemo(() => {
    if (!showCompare) return null;
    const res = runErrorComparison(config);
    return {
      withErrors: computeSimulationMetrics(res.withErrors),
      withoutErrors: computeSimulationMetrics(res.withoutErrors),
    };
  }, [showCompare, config]);

  // Keyboard shortcuts: Space (Play/Pause/Resume), S (Step), N (Next Frame), R (Reset), F (Fullscreen)
  useEffect(() => {
    const handleKey = (e) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (simState.status === 'running') pause();
        else if (simState.status === 'paused') resume();
        else start();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        stepForward();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        nextFrame();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        reset();
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onToggleFullscreen?.();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [simState.status, start, pause, resume, stepForward, nextFrame, reset, onToggleFullscreen]);

  const toggleManualLossFrame = (seq) => {
    const exists = config.manualLossFrames.includes(seq);
    const updated = exists
      ? config.manualLossFrames.filter((n) => n !== seq)
      : [...config.manualLossFrames, seq].sort((a, b) => a - b);
    updateConfig({ lossMode: 'manual', manualLossFrames: updated });
  };

  const toggleManualAckLoss = (ackNum) => {
    const exists = config.ackLossNumbers.includes(ackNum);
    const updated = exists
      ? config.ackLossNumbers.filter((n) => n !== ackNum)
      : [...config.ackLossNumbers, ackNum].sort((a, b) => a - b);
    updateConfig({ ackLossEnabled: updated.length > 0, ackLossNumbers: updated });
  };

  return (
    <div className="space-y-5">
      {/* Top Scenario Presets Bar */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Ready-Made Simulation Scenarios
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Select a scenario to load & start Go-Back-N ARQ immediately
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {SIMULATION_SCENARIOS.map((sc) => {
            const active = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => applyScenario(sc, true)}
                title={sc.description}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-500 shadow-md shadow-blue-600/25'
                    : 'bg-slate-100 dark:bg-navy-900/80 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-cyan-500/50'
                }`}
              >
                <span>{sc.name}</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] ${
                    active ? 'bg-white/20 text-white' : 'bg-cyan-500/15 text-cyan-500'
                  }`}
                >
                  {sc.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Simulation Controls Toolbar */}
      <div className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={start}
            disabled={simState.status === 'running'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/25 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed transition"
          >
            <Play className="w-3.5 h-3.5" />
            {simState.completed ? 'Restart Simulation' : 'Start Simulation'}
          </button>

          <button
            type="button"
            onClick={pause}
            disabled={simState.status !== 'running'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <Pause className="w-3.5 h-3.5" />
            Pause
          </button>

          <button
            type="button"
            onClick={resume}
            disabled={simState.status !== 'paused' || simState.completed}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <Play className="w-3.5 h-3.5" />
            Resume
          </button>

          <button
            type="button"
            onClick={stepForward}
            disabled={simState.completed}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 disabled:opacity-40 transition"
          >
            <StepForward className="w-3.5 h-3.5 text-cyan-500" />
            Step Forward
          </button>

          <button
            type="button"
            onClick={nextFrame}
            disabled={simState.completed}
            title="Manually transmit next frame in sender window"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 disabled:opacity-40 transition"
          >
            <Send className="w-3.5 h-3.5" />
            Next Frame
          </button>

          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/25 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={toggleAutoPlay}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              isAutoPlay
                ? 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border-cyan-500/40'
                : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            Auto Play: {isAutoPlay ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Speed Controller + Compare + Fullscreen */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-medium text-slate-500 mr-1">Speed:</span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-mono font-bold transition ${
                  speed === s
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-800'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCompare((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
              showCompare
                ? 'bg-violet-600 text-white border-violet-500'
                : 'bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-violet-500/50'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            Compare Error Impact
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/50 transition"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Exit Full' : 'Full Screen'}
          </button>
        </div>
      </div>

      {/* Live Mini Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {[
          { label: 'Sim Time', val: `${metrics.totalTimeSec}s`, color: 'text-cyan-500' },
          { label: 'Frames Sent', val: metrics.framesSent, color: 'text-blue-500' },
          { label: 'Delivered', val: `${metrics.framesReceived}/${metrics.totalFrames}`, color: 'text-emerald-500' },
          { label: 'ACKs Recv', val: metrics.acksReceived, color: 'text-teal-500' },
          { label: 'Frames Lost', val: metrics.framesLost, color: 'text-rose-500' },
          { label: 'Retransmitted', val: metrics.retransmittedFrames, color: 'text-purple-500' },
          { label: 'Timeouts', val: metrics.timeouts, color: 'text-amber-500' },
          { label: 'Efficiency', val: `${metrics.efficiency}%`, color: 'text-indigo-500' },
        ].map((item) => (
          <div
            key={item.label}
            className="glass-card rounded-xl px-3 py-2.5 flex flex-col justify-between"
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {item.label}
            </span>
            <span className={`text-base font-bold font-mono mt-0.5 ${item.color}`}>
              {item.val}
            </span>
          </div>
        ))}
      </div>

      {/* Completion Summary Banner */}
      {simState.completed && (
        <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-r from-emerald-500/15 via-cyan-500/10 to-blue-500/15 border border-emerald-500/35 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Simulation Complete — All {metrics.totalFrames} Frames Delivered Reliably!
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Total Transmissions: <strong className="font-mono">{metrics.framesSent}</strong> •
                Retransmissions: <strong className="font-mono">{metrics.retransmittedFrames}</strong> •
                Timeouts: <strong className="font-mono">{metrics.timeouts}</strong> •
                Efficiency: <strong className="font-mono text-emerald-500">{metrics.efficiency}%</strong> •
                Sim Time: <strong className="font-mono">{metrics.totalTimeSec}s</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportSimulationPDF(simState)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 transition shadow"
            >
              <FileText className="w-3.5 h-3.5" />
              Download PDF Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate?.('analytics')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-navy-800 text-white border border-slate-700 hover:border-cyan-500 transition"
            >
              <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
              View Analytics
            </button>
          </div>
        </div>
      )}

      {/* Normal vs Error Comparison Panel */}
      {showCompare && errorComparison && (
        <div className="glass-card rounded-2xl p-4 sm:p-5 border-violet-500/30">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GitCompare className="w-4 h-4 text-violet-500" />
              Protocol Impact Comparison: Normal Transmission vs Current Error Configuration
            </h3>
            <button
              type="button"
              onClick={() => setShowCompare(false)}
              className="text-xs text-slate-400 hover:text-slate-200"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
              <p className="font-bold text-emerald-600 dark:text-emerald-400">
                Baseline: Error-Free Go-Back-N (N={config.windowSize})
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <span>Total Tx: {errorComparison.withoutErrors.framesSent}</span>
                <span>Retransmits: {errorComparison.withoutErrors.retransmittedFrames}</span>
                <span>Timeouts: {errorComparison.withoutErrors.timeouts}</span>
                <span>Efficiency: {errorComparison.withoutErrors.efficiency}%</span>
                <span>Duration: {errorComparison.withoutErrors.totalTimeSec}s</span>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-1.5">
              <p className="font-bold text-rose-600 dark:text-rose-400">
                Current Config ({config.lossMode.toUpperCase()} Error Mode)
              </p>
              <div className="grid grid-cols-2 gap-2 font-mono">
                <span>Total Tx: {errorComparison.withErrors.framesSent}</span>
                <span>Retransmits: {errorComparison.withErrors.retransmittedFrames}</span>
                <span>Timeouts: {errorComparison.withErrors.timeouts}</span>
                <span>Efficiency: {errorComparison.withErrors.efficiency}%</span>
                <span>Duration: {errorComparison.withErrors.totalTimeSec}s</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Split Workspace: Left Visual Protocol Engine + Right Config & Error Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Visual Protocol Stage (8 cols) */}
        <div className="xl:col-span-8 space-y-4">
          <Sender simState={simState} onToggleManualLoss={toggleManualLossFrame} />
          <NetworkChannel simState={simState} onDropPacket={dropInFlightPacket} />
          <Receiver simState={simState} />
        </div>

        {/* Config + Frame Loss & Error Panel (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Protocol Parameters */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                Protocol Parameters
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                {simState.status === 'idle' ? 'Editable' : 'Editing resets sim'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Total Frames (2–30)
                </span>
                <input
                  type="number"
                  min={2}
                  max={30}
                  value={config.totalFrames}
                  onChange={(e) => updateConfig({ totalFrames: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Window Size N (1–12)
                </span>
                <input
                  type="number"
                  min={1}
                  max={Math.min(12, config.totalFrames)}
                  value={config.windowSize}
                  onChange={(e) => updateConfig({ windowSize: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Frame Delay (ms)
                </span>
                <input
                  type="number"
                  min={300}
                  max={5000}
                  step={100}
                  value={config.frameDelay}
                  onChange={(e) => updateConfig({ frameDelay: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  ACK Delay (ms)
                </span>
                <input
                  type="number"
                  min={300}
                  max={5000}
                  step={100}
                  value={config.ackDelay}
                  onChange={(e) => updateConfig({ ackDelay: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Timeout (ms)
                </span>
                <input
                  type="number"
                  min={800}
                  max={12000}
                  step={200}
                  value={config.timeoutDuration}
                  onChange={(e) => updateConfig({ timeoutDuration: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono focus:outline-none focus:border-cyan-500"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Sim Mode
                </span>
                <select
                  value={config.simulationMode}
                  onChange={(e) => updateConfig({ simulationMode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-medium focus:outline-none focus:border-cyan-500"
                >
                  <option value="auto">Automatic</option>
                  <option value="manual">Manual Step</option>
                </select>
              </label>
            </div>
          </div>

          {/* Frame Loss & Error Simulation Module */}
          <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <AlertOctagon className="w-4 h-4 text-rose-500" />
                Frame Loss & Error Simulation
                <TooltipInfo term="Go-Back-N ARQ" />
              </h3>
            </div>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs">
              {[
                { id: 'none', label: 'No Loss' },
                { id: 'manual', label: 'Manual Loss' },
                { id: 'random', label: 'Random %' },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => updateConfig({ lossMode: mode.id })}
                  className={`py-1.5 rounded-lg font-semibold transition ${
                    config.lossMode === mode.id
                      ? 'bg-rose-600 text-white shadow'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-navy-800'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {config.lossMode === 'manual' && (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Select frames whose 1st transmission will be lost:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: config.totalFrames }, (_, seq) => {
                    const selected = config.manualLossFrames.includes(seq);
                    return (
                      <button
                        key={seq}
                        type="button"
                        onClick={() => toggleManualLossFrame(seq)}
                        className={`w-8 h-8 rounded-lg text-xs font-mono font-bold border transition ${
                          selected
                            ? 'bg-rose-600 text-white border-rose-500 shadow'
                            : 'bg-slate-100 dark:bg-navy-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                        }`}
                      >
                        {seq}
                      </button>
                    );
                  })}
                </div>

                {/* Optional ACK Loss Selector */}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    Optional: Drop specific ACK(s) on 1st attempt:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: Math.min(8, config.totalFrames) }, (_, i) => i + 1).map(
                      (ackNum) => {
                        const selected = config.ackLossNumbers.includes(ackNum);
                        return (
                          <button
                            key={ackNum}
                            type="button"
                            onClick={() => toggleManualAckLoss(ackNum)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold border transition ${
                              selected
                                ? 'bg-amber-600 text-white border-amber-500'
                                : 'bg-slate-100 dark:bg-navy-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            ACK {ackNum}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>
            )}

            {config.lossMode === 'random' && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    Frame Loss Probability
                  </span>
                  <span className="font-mono font-bold text-rose-500">
                    {config.lossProbability}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={70}
                  step={5}
                  value={config.lossProbability}
                  onChange={(e) => updateConfig({ lossProbability: Number(e.target.value) })}
                  className="w-full accent-rose-500"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Each transmitted frame has a {config.lossProbability}% chance of dropping mid-channel.
                </p>
              </div>
            )}

            {config.lossMode === 'none' && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5">
                Error-free channel active. You can still click any live packet in transit to simulate ad-hoc frame loss!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Live Event Log */}
      <EventLog
        logs={simState.logs}
        config={config}
        onClear={clearLogs}
        onExportPDF={() => exportSimulationPDF(simState)}
      />
    </div>
  );
}
