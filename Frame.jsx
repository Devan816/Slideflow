import React from 'react';
import { motion } from 'framer-motion';
import { FRAME_STATUS } from '../logic/goBackN';

const STATUS_CONFIG = {
  [FRAME_STATUS.WAITING]: {
    label: 'Waiting',
    bg: 'bg-slate-200/80 dark:bg-slate-800/80',
    border: 'border-slate-300 dark:border-slate-600/70',
    text: 'text-slate-700 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  [FRAME_STATUS.TRANSMITTING]: {
    label: 'Transmitting',
    bg: 'bg-blue-500/20 dark:bg-blue-600/25',
    border: 'border-blue-500',
    text: 'text-blue-700 dark:text-blue-300',
    dot: 'bg-blue-500 animate-pulse',
  },
  [FRAME_STATUS.UNACKED]: {
    label: 'Waiting ACK',
    bg: 'bg-amber-500/20 dark:bg-amber-500/20',
    border: 'border-amber-500',
    text: 'text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  [FRAME_STATUS.ACKED]: {
    label: 'ACKed',
    bg: 'bg-emerald-500/20 dark:bg-emerald-500/20',
    border: 'border-emerald-500',
    text: 'text-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  [FRAME_STATUS.LOST]: {
    label: 'Lost',
    bg: 'bg-rose-500/20 dark:bg-rose-500/25',
    border: 'border-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  [FRAME_STATUS.RETRANSMITTED]: {
    label: 'Retransmitted',
    bg: 'bg-purple-500/20 dark:bg-purple-600/25',
    border: 'border-purple-500',
    text: 'text-purple-800 dark:text-purple-300',
    dot: 'bg-purple-500 animate-pulse',
  },
};

export default function Frame({
  frame,
  inWindow,
  isBase,
  isNext,
  markedForLoss,
  clickableLoss,
  onToggleManualLoss,
}) {
  const style = STATUS_CONFIG[frame.status] || STATUS_CONFIG[FRAME_STATUS.WAITING];

  return (
    <motion.button
      type="button"
      layout
      onClick={() => clickableLoss && onToggleManualLoss?.(frame.seq)}
      title={
        clickableLoss
          ? `Frame ${frame.seq} (${style.label}) — Click to toggle manual frame loss`
          : `Frame ${frame.seq}: ${style.label} (Attempts: ${frame.attempts})`
      }
      className={`relative flex flex-col items-center justify-center w-14 h-16 sm:w-16 sm:h-[70px] rounded-xl border-2 transition-all duration-200 select-none ${
        style.bg
      } ${style.border} ${style.text} ${
        inWindow
          ? 'ring-2 ring-cyan-400/70 ring-offset-2 ring-offset-white dark:ring-offset-navy-900 shadow-md shadow-cyan-500/15'
          : 'opacity-90'
      } ${clickableLoss ? 'cursor-pointer hover:scale-105' : 'cursor-default'}`}
    >
      {/* Base / Next badges */}
      {isBase && (
        <span className="absolute -top-2.5 left-1 px-1 py-0.2 rounded text-[9px] font-bold bg-cyan-500 text-navy-950 shadow">
          BASE
        </span>
      )}
      {isNext && (
        <span className="absolute -top-2.5 right-1 px-1 py-0.2 rounded text-[9px] font-bold bg-indigo-500 text-white shadow">
          NEXT
        </span>
      )}

      {/* Manual loss marker */}
      {markedForLoss && (
        <span
          className="absolute -bottom-2 px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-rose-600 text-white shadow"
          title="Scheduled to lose 1st transmission"
        >
          LOSS
        </span>
      )}

      {/* Attempt badge */}
      {frame.attempts > 1 && (
        <span className="absolute top-1 right-1 text-[9px] font-mono font-bold px-1 rounded bg-purple-600/90 text-white">
          ×{frame.attempts}
        </span>
      )}

      <span className="text-[10px] uppercase opacity-75 font-semibold">FRM</span>
      <span className="text-base sm:text-lg font-extrabold font-mono leading-tight">
        {frame.seq}
      </span>
      <span className="mt-0.5 flex items-center gap-1 text-[9px] font-medium">
        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
        <span className="truncate max-w-[46px]">{style.label}</span>
      </span>
    </motion.button>
  );
}
