import React, { useState } from 'react';
import { BookOpen, Sparkles, GraduationCap, ArrowRight, Play } from 'lucide-react';

const CONCEPTS = [
  {
    id: 'sliding-window',
    title: '1. What is the Sliding Window Protocol?',
    beginner:
      'Instead of sending one frame and waiting for a reply before sending the next, the Sliding Window Protocol lets a sender transmit multiple frames back-to-back up to a limit called the Window Size (N). As acknowledgements return, the window "slides" forward to allow new frames.',
    advanced:
      'A flow-control and pipelining mechanism operating at the Data Link (and Transport) layer. Sender maintains pointers base (oldest unACKed frame) and nextSeqNum, constrained by nextSeqNum < base + N. Maximum unacknowledged frames in flight equals N.',
    analogy:
      'Think of a conveyor belt that holds 4 boxes at once. You keep loading boxes until 4 are on the belt; every time a receipt comes back from the destination, the belt moves forward one slot.',
    diagram: '[ 0 ACKed ] [ 1 UnACKed | 2 UnACKed | 3 Sent | 4 Ready ] [ 5 Waiting ]',
  },
  {
    id: 'go-back-n',
    title: '2. What is Go-Back-N ARQ?',
    beginner:
      'Go-Back-N (GBN) is a reliable transmission rule: the sender can send up to N frames in a row, while the receiver only accepts frames in strict order. If frame 2 is lost, the receiver rejects frames 3 and 4, and the sender goes back to frame 2 and resends 2, 3, and 4.',
    advanced:
      'An ARQ scheme with Sender Window N > 1 and Receiver Window RWS = 1. Because the receiver has zero out-of-order buffering, any frame seq != expectedSeqNum is discarded, and a cumulative ACK for expectedSeqNum is returned. Upon timeout of base, sender resets nextSeqNum = base.',
    analogy:
      'Reading pages of a textbook aloud over a phone call: if the listener misses page 3, they ask you to go back to page 3 and re-read from there rather than skipping ahead.',
    diagram: 'Frame 2 Lost ──✕   |   Frame 3 Discarded ──✕   |   Timeout ──▶ Resend 2, 3, 4',
  },
  {
    id: 'flow-control',
    title: '3. What is Flow Control?',
    beginner:
      'Flow control ensures a fast sender does not overwhelm a slower receiver with too much data at once. The sliding window size limits how many unacknowledged frames can be sent before pausing.',
    advanced:
      'Prevents receive buffer overflow by bounding outstanding bytes/frames in transit to the advertised or configured window N. In stop-and-wait, N = 1; in pipelined ARQ, N scales with Bandwidth-Delay Product (BDP).',
    analogy:
      'Pouring water into a funnel: you match your pouring speed to how fast the funnel drains so it never overflows.',
    diagram: 'Sender Rate ──(Controlled by Window N)──▶ Receiver Buffer',
  },
  {
    id: 'acknowledgement',
    title: '4. What is an Acknowledgement (ACK)?',
    beginner:
      'An Acknowledgement (ACK) is a short control message sent from the receiver back to the sender saying, "I received your frame safely!"',
    advanced:
      'Control feedback frame containing an acknowledgement number. Positive ACKs confirm error-free delivery (verified via CRC/checksum) and trigger sender window advancement and timer resets.',
    analogy:
      'Sending a certified package and receiving a signed delivery receipt on your phone.',
    diagram: 'Sender ── Frame k ──▶ Receiver ── ACK(k+1) ──▶ Sender',
  },
  {
    id: 'sequence-number',
    title: '5. What is a Sequence Number?',
    beginner:
      'A sequence number is a label (0, 1, 2, 3...) stamped on every frame so the receiver knows the exact order of frames and can spot missing or duplicate frames.',
    advanced:
      'An m-bit header field wrapping modulo 2^m. For Go-Back-N ARQ to avoid sequence ambiguity when ACKs are lost, the window size must satisfy N <= 2^m - 1.',
    analogy:
      'Page numbers on a multi-page fax or numbered tickets at a bakery counter.',
    diagram: 'Header[ Seq = 0 ] → Header[ Seq = 1 ] → Header[ Seq = 2 ]',
  },
  {
    id: 'timeout',
    title: '6. What is a Timeout?',
    beginner:
      'When the sender sends a frame, it starts a stopwatch. If no ACK comes back before the stopwatch runs out, a Timeout occurs — telling the sender the frame (or its ACK) was probably lost.',
    advanced:
      'Go-Back-N uses a single logical retransmission timer bound to the oldest unacknowledged frame (base). Each time base advances via a valid ACK and unACKed frames remain, the timer restarts from 0.',
    analogy:
      'Ordering food online with a 30-minute guarantee: if no confirmation arrives by 30 minutes, you reorder.',
    diagram: 'Timer Start (t=0) ──────────▶ Timeout (T_out) ──▶ Retransmit Window',
  },
  {
    id: 'retransmission',
    title: '7. What is Retransmission?',
    beginner:
      'Retransmission means sending a frame again after a loss or timeout. In Go-Back-N, the sender retransmits the lost frame AND all subsequent frames that were already sent in that window.',
    advanced:
      'Automatic Repeat reQuest recovery action. On timeout at base, all frames in [base .. nextSeqNum - 1] are re-queued and transmitted sequentially. Simple receiver logic, at the cost of redundant bandwidth on high-loss links.',
    analogy:
      'Re-uploading a batch of photos starting from the failed file when a folder sync disconnects.',
    diagram: 'Timeout at F1 ──▶ Re-send F1, F2, F3 (Purple Retransmitted Packets)',
  },
  {
    id: 'cumulative-ack',
    title: '8. What is Cumulative Acknowledgement?',
    beginner:
      'Instead of sending a separate ACK for every single frame, one Cumulative ACK like "ACK 4" confirms that Frames 0, 1, 2, and 3 were all received safely and the receiver now expects Frame 4.',
    advanced:
      'ACK(k) implies receipt of all sequence numbers < k. This makes Go-Back-N resilient to occasional lost ACKs: if ACK 2 is lost but ACK 3 arrives before timeout, ACK 3 cumulatively acknowledges both Frame 1 and Frame 2!',
    analogy:
      'Saying "I am ready for chapter 5" — which automatically confirms you finished chapters 1 through 4.',
    diagram: 'Frames 0, 1, 2 received ──▶ Single ACK 3 advances base directly to 3!',
  },
];

export default function Learning({ onNavigate }) {
  const [mode, setMode] = useState('beginner'); // 'beginner' | 'advanced'

  return (
    <div className="space-y-6">
      {/* Header + Beginner/Advanced Mode Switch */}
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Computer Networks Learning Center
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Master Sliding Window & Go-Back-N ARQ concepts with visual diagrams and real-world analogies.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-xs">
          <button
            type="button"
            onClick={() => setMode('beginner')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition ${
              mode === 'beginner'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Beginner Mode
          </button>
          <button
            type="button"
            onClick={() => setMode('advanced')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition ${
              mode === 'advanced'
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Advanced Mode
          </button>
        </div>
      </div>

      {/* Interactive SVG Flow Diagram */}
      <div className="glass-card rounded-2xl p-5">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Visual Architecture: How Go-Back-N ARQ Operates
        </h3>
        <div className="rounded-xl p-4 bg-slate-950/95 border border-slate-800 overflow-x-auto">
          <svg viewBox="0 0 760 190" className="w-full min-w-[600px] h-44">
            {/* Sender Box */}
            <rect x="20" y="25" width="170" height="140" rx="14" fill="#101B3B" stroke="#3B82F6" strokeWidth="2" />
            <text x="105" y="52" textAnchor="middle" fill="#60A5FA" fontSize="13" fontWeight="bold">SENDER (Window N)</text>
            <rect x="38" y="68" width="28" height="32" rx="6" fill="#10B981" />
            <text x="52" y="88" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">0</text>
            <rect x="72" y="68" width="28" height="32" rx="6" fill="#F59E0B" />
            <text x="86" y="88" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">1</text>
            <rect x="106" y="68" width="28" height="32" rx="6" fill="#EF4444" />
            <text x="120" y="88" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">2</text>
            <rect x="140" y="68" width="28" height="32" rx="6" fill="#3B82F6" />
            <text x="154" y="88" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">3</text>
            <text x="105" y="125" textAnchor="middle" fill="#94A3B8" fontSize="10">base=1, Timer on Frame 1</text>
            <text x="105" y="145" textAnchor="middle" fill="#A855F7" fontSize="10">Timeout → Resend 1, 2, 3</text>

            {/* Channel Arrows */}
            <line x1="205" y1="58" x2="545" y2="58" stroke="#3B82F6" strokeWidth="2.5" strokeDasharray="6 4" />
            <polygon points="545,53 557,58 545,63" fill="#3B82F6" />
            <rect x="315" y="42" width="120" height="24" rx="6" fill="#1D4ED8" />
            <text x="375" y="58" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">Frame 1, 2, 3 →</text>

            <line x1="205" y1="98" x2="380" y2="98" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
            <text x="395" y="103" fill="#F87171" fontSize="12" fontWeight="bold">✕ Frame 2 Lost!</text>

            <line x1="555" y1="138" x2="215" y2="138" stroke="#10B981" strokeWidth="2.5" strokeDasharray="6 4" />
            <polygon points="215,133 203,138 215,143" fill="#10B981" />
            <rect x="315" y="123" width="125" height="24" rx="6" fill="#059669" />
            <text x="377" y="139" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">← Cumulative ACK 1</text>

            {/* Receiver Box */}
            <rect x="570" y="25" width="170" height="140" rx="14" fill="#0B1F2E" stroke="#10B981" strokeWidth="2" />
            <text x="655" y="52" textAnchor="middle" fill="#34D399" fontSize="13" fontWeight="bold">RECEIVER (RWS=1)</text>
            <text x="655" y="82" textAnchor="middle" fill="#E2E8F0" fontSize="11">Accepts in-order only</text>
            <text x="655" y="104" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="bold">expectedSeq = 1</text>
            <text x="655" y="128" textAnchor="middle" fill="#F87171" fontSize="10">Discards F3 (out-of-order)</text>
            <text x="655" y="148" textAnchor="middle" fill="#22D3EE" fontSize="10">Generates ACK(expectedSeq)</text>
          </svg>
        </div>
      </div>

      {/* 8 Concept Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CONCEPTS.map((c) => (
          <div key={c.id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                {c.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {mode === 'beginner' ? c.beginner : c.advanced}
              </p>

              {mode === 'advanced' && (
                <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <strong>Core Intuition:</strong> {c.beginner}
                </p>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <div className="rounded-xl p-2.5 bg-slate-950/90 text-cyan-300 font-mono text-xs border border-slate-800 overflow-x-auto">
                {c.diagram}
              </div>
              <div className="rounded-xl p-2.5 bg-blue-500/10 border border-blue-500/20 text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-blue-500">Real-world Example:</strong> {c.analogy}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Ready to watch these concepts happen live?
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Test cumulative ACKs, timeouts, and out-of-order rejection in the interactive simulator.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-600/25 hover:brightness-110 transition"
        >
          <Play className="w-4 h-4" />
          Open GBN Simulator
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
