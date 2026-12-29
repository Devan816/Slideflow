import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

const TERM_DEFINITIONS = {
  'Sliding Window':
    'A range of sequence numbers [base .. base + N - 1] that the sender is allowed to transmit without waiting for individual ACKs.',
  'Go-Back-N ARQ':
    'An Automatic Repeat reQuest protocol where the sender can pipeline up to N frames, but if one frame is lost or times out, all frames from that frame onward are retransmitted.',
  'Cumulative ACK':
    'An acknowledgement ACK(k) confirming that all frames up to k-1 have been received correctly and the receiver expects frame k next.',
  'Timeout Timer':
    'A single sender timer tracking the oldest unacknowledged frame (base). If it expires before an ACK advances base, Go-Back-N retransmission triggers.',
  'Out-of-Order Frame':
    'A frame arriving with seq != expectedSeqNum. Go-Back-N receivers have a receive window size of 1 and discard out-of-order frames immediately.',
  'Protocol Efficiency':
    'Ratio of uniquely delivered frames to total transmissions (including retransmissions). Fewer losses & larger pipelining improve efficiency.',
  'Sequence Number':
    'A unique identifier attached to each frame so the receiver can detect missing, duplicate, or out-of-order frames.',
};

export default function TooltipInfo({ term, customText, className = '' }) {
  const [open, setOpen] = useState(false);
  const text = customText || TERM_DEFINITIONS[term] || term;

  return (
    <span
      className={`relative inline-flex items-center align-middle ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Explain ${term}`}
        className="ml-1 text-slate-400 hover:text-cyan-400 transition-colors focus:outline-none"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>
      {open && (
        <span className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 rounded-xl text-xs leading-relaxed text-slate-100 bg-navy-900/95 border border-cyan-500/30 shadow-xl backdrop-blur-md pointer-events-none">
          <span className="block font-semibold text-cyan-400 mb-0.5">{term}</span>
          {text}
        </span>
      )}
    </span>
  );
}
