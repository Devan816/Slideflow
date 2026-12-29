import React from 'react';
import { Server, Clock, ArrowRight } from 'lucide-react';
import Frame from './Frame';
import TooltipInfo from './TooltipInfo';
import { FRAME_STATUS } from '../logic/goBackN';

export default function Sender({ simState, onToggleManualLoss }) {
  const { config, base, nextSeqNum, frames, timerActive, timerElapsedMs } = simState;
  const winStart = base;
  const winEnd = Math.min(config.totalFrames - 1, base + config.windowSize - 1);
  const timerPct = timerActive
    ? Math.min(100, Math.round((timerElapsedMs / config.timeoutDuration) * 100))
    : 0;
  const remainingMs = timerActive ? Math.max(0, config.timeoutDuration - timerElapsedMs) : 0;

  const waitingCount = frames.filter((f) => f.status === FRAME_STATUS.WAITING).length;
  const unackedCount = frames.filter(
    (f) =>
      f.status === FRAME_STATUS.UNACKED ||
      f.status === FRAME_STATUS.TRANSMITTING ||
      f.status === FRAME_STATUS.RETRANSMITTED ||
      f.status === FRAME_STATUS.LOST
  ).length;
  const ackedCount = frames.filter((f) => f.status === FRAME_STATUS.ACKED).length;

  const canConfigureLoss = config.lossMode === 'manual' && simState.status === 'idle';

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/25">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Sender Node (Host A)
              </h2>
              <TooltipInfo term="Sliding Window" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Window N = <span className="font-mono font-semibold text-cyan-500">{config.windowSize}</span>{' '}
              • Active Range:{' '}
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                {base < config.totalFrames ? `[${winStart}..${winEnd}]` : 'All ACKed'}
              </span>
            </p>
          </div>
        </div>

        {/* Sender Counters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono">
            base: <strong className="text-cyan-500">{base}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono">
            nextSeq: <strong className="text-indigo-400">{nextSeqNum}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-mono">
            ACKed: {ackedCount}/{config.totalFrames}
          </span>
        </div>
      </div>

      {/* Timeout Timer Bar for Oldest Unacknowledged Frame */}
      <div className="rounded-xl p-3 bg-slate-100/90 dark:bg-navy-900/80 border border-slate-200 dark:border-slate-700/70">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <Clock className={`w-3.5 h-3.5 ${timerPct > 75 ? 'text-rose-500 animate-pulse' : 'text-amber-500'}`} />
            Retransmission Timer {timerActive ? `(Tracking Frame ${base})` : '(Idle)'}
            <TooltipInfo term="Timeout Timer" />
          </span>
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
            {timerActive
              ? `${Math.round(timerElapsedMs)} / ${config.timeoutDuration} ms (${Math.round(
                  remainingMs
                )}ms left)`
              : `0 / ${config.timeoutDuration} ms`}
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-navy-950 overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ${
              timerPct > 80
                ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                : 'bg-gradient-to-r from-cyan-500 to-amber-500'
            }`}
            style={{ width: `${timerPct}%` }}
          />
        </div>
      </div>

      {/* Sliding Window Frame Buffer */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2.5">
          <span className="flex items-center gap-1.5">
            Sender Buffer & Sliding Window
            {canConfigureLoss && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-rose-500/15 text-rose-500 font-medium">
                Tip: Click any frame to mark/unmark manual loss
              </span>
            )}
          </span>
          <span className="hidden sm:flex items-center gap-3 font-mono text-[11px]">
            <span>Waiting: {waitingCount}</span>
            <span>In-Window/Unacked: {unackedCount}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-3 pb-2 px-2 rounded-xl bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800">
          {frames.map((frame) => {
            const inWindow =
              base < config.totalFrames && frame.seq >= winStart && frame.seq <= winEnd;
            const isBase = frame.seq === base && base < config.totalFrames;
            const isNext = frame.seq === nextSeqNum && nextSeqNum < config.totalFrames;
            const markedForLoss =
              config.lossMode === 'manual' && config.manualLossFrames.includes(frame.seq);

            return (
              <Frame
                key={frame.seq}
                frame={frame}
                inWindow={inWindow}
                isBase={isBase}
                isNext={isNext}
                markedForLoss={markedForLoss}
                clickableLoss={canConfigureLoss}
                onToggleManualLoss={onToggleManualLoss}
              />
            );
          })}
        </div>
      </div>

      {/* Color State Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" /> Waiting
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Transmitting
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Waiting ACK
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Received / ACKed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Lost Frame
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-purple-500" /> Retransmitted
        </span>
        <span className="ml-auto hidden md:inline-flex items-center gap-1 text-cyan-500 font-medium">
          Cyan ring = Active Window <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}
