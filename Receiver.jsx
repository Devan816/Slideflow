import React from 'react';
import { MonitorCheck, CheckCircle2, AlertTriangle } from 'lucide-react';
import TooltipInfo from './TooltipInfo';

export default function Receiver({ simState }) {
  const {
    config,
    expectedSeqNum,
    receiverStatus,
    receiverStateType,
    receivedFrames,
    outOfOrderFrames,
    metrics,
  } = simState;

  const badgeColors = {
    idle: 'bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30',
    accepted: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    rejected: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    complete: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
  };

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/25">
            <MonitorCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Receiver Node (Host B)
              </h2>
              <TooltipInfo term="Cumulative ACK" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Receive Window = <span className="font-mono font-semibold text-emerald-500">1</span> (Strict In-Order Delivery)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`px-3 py-1 rounded-full border font-medium ${
              badgeColors[receiverStateType] || badgeColors.idle
            }`}
          >
            {receiverStatus}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 font-mono">
            expectedSeq:{' '}
            <strong className="text-emerald-500">
              {expectedSeqNum < config.totalFrames ? expectedSeqNum : 'Done'}
            </strong>
          </span>
        </div>
      </div>

      {/* Receiver Buffers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* In-Order Accepted Frames */}
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Successfully Received (In-Order)
            </span>
            <span className="font-mono text-slate-500">
              {receivedFrames.length}/{config.totalFrames}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[34px] items-center">
            {receivedFrames.length === 0 ? (
              <span className="text-xs text-slate-400 italic">No frames accepted yet...</span>
            ) : (
              receivedFrames.map((seq) => (
                <span
                  key={seq}
                  className="px-2 py-1 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40"
                >
                  F{seq}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Out-of-Order / Duplicate Rejections */}
        <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-navy-950/60 border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-3.5 h-3.5" />
              Discarded Out-of-Order / Duplicate
              <TooltipInfo term="Out-of-Order Frame" />
            </span>
            <span className="font-mono text-slate-500">{metrics.outOfOrderRejected}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[34px] items-center">
            {outOfOrderFrames.length === 0 ? (
              <span className="text-xs text-slate-400 italic">None discarded</span>
            ) : (
              outOfOrderFrames.slice(-10).map((item, idx) => (
                <span
                  key={`${item.seq}-${item.timeMs}-${idx}`}
                  title={`Received F${item.seq} while expecting F${item.expected}`}
                  className="px-2 py-1 rounded-lg text-xs font-mono font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/35"
                >
                  F{item.seq} ✕
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800">
        <span>
          Cumulative ACKs Generated:{' '}
          <strong className="font-mono text-cyan-500">{metrics.acksGenerated}</strong>
        </span>
        <span>
          Last ACK Sent:{' '}
          <strong className="font-mono text-emerald-500">
            {expectedSeqNum > 0 ? `ACK ${expectedSeqNum}` : 'None'}
          </strong>
        </span>
      </div>
    </div>
  );
}
