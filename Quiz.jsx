import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Award, ArrowRight } from 'lucide-react';

const QUESTIONS = [
  {
    id: 1,
    topic: 'Sliding Window Basics',
    question: 'What is the primary purpose of the Sliding Window Protocol in Computer Networks?',
    options: [
      'Encrypting packet payloads before transmission',
      'Providing flow control and pipelined reliable frame transmission',
      'Assigning MAC addresses to network interface cards',
      'Compressing audio and video streams at the application layer',
    ],
    answer: 1,
    explanation:
      'Sliding Window allows the sender to transmit multiple frames before waiting for ACKs (pipelining) while bounding outstanding frames to prevent receiver buffer overflow (flow control).',
  },
  {
    id: 2,
    topic: 'Go-Back-N Receiver',
    question: 'In Go-Back-N ARQ, what is the receiver window size?',
    options: ['N (same as sender)', '2N', '1', 'Unlimited'],
    answer: 2,
    explanation:
      'A Go-Back-N receiver has a receive window size of 1. It accepts only the exact next expected in-order frame and discards any out-of-order frames.',
  },
  {
    id: 3,
    topic: 'Out-of-Order Frames',
    question:
      'Suppose a Go-Back-N receiver expects Frame 2, but Frame 2 is lost and Frame 3 arrives. What does the receiver do?',
    options: [
      'Buffers Frame 3 and waits for Frame 2',
      'Discards Frame 3 and continues expecting Frame 2',
      'Sends a positive ACK for Frame 3',
      'Terminates the connection immediately',
    ],
    answer: 1,
    explanation:
      'In Go-Back-N ARQ, out-of-order frames are immediately discarded because the receiver does not buffer frames beyond expectedSeqNum.',
  },
  {
    id: 4,
    topic: 'Cumulative Acknowledgements',
    question: 'What does a cumulative ACK 4 sent by a Go-Back-N receiver indicate?',
    options: [
      'Only Frame 4 was received correctly',
      'Frame 4 was corrupted and must be resent',
      'Frames 0, 1, 2, and 3 were received in order, and Frame 4 is expected next',
      'The sender must shrink its window size to 4',
    ],
    answer: 2,
    explanation:
      'A cumulative ACK(k) confirms that all frames up to k-1 have been received error-free in order, and the receiver is ready for frame k.',
  },
  {
    id: 5,
    topic: 'Timeout & Retransmission',
    question:
      'If Sender has transmitted Frames 2, 3, 4, 5 (Window N=4) and a timeout occurs for Frame 2, which frames are retransmitted in Go-Back-N?',
    options: [
      'Only Frame 2',
      'Frames 2, 3, 4, and 5',
      'Only Frame 5',
      'Frames 3, 4, and 5',
    ],
    answer: 1,
    explanation:
      'Go-Back-N resets nextSeqNum back to base (Frame 2) and retransmits all outstanding unacknowledged frames in the window: Frames 2, 3, 4, and 5.',
  },
  {
    id: 6,
    topic: 'Sender Timer',
    question: 'How many active retransmission timers does a standard Go-Back-N sender maintain?',
    options: [
      'One timer per frame currently in the window',
      'One single timer for the oldest unacknowledged frame (base)',
      'Two timers: one for sender, one for receiver',
      'Zero timers; acknowledgements never time out',
    ],
    answer: 1,
    explanation:
      'Go-Back-N maintains one logical timer tracking the oldest unacknowledged frame (base), keeping sender timer management lightweight.',
  },
  {
    id: 7,
    topic: 'Sequence Numbers',
    question:
      'If sequence numbers use m = 3 bits (values 0 through 7), what is the maximum valid sender window size N for Go-Back-N ARQ?',
    options: ['8', '7', '4', '3'],
    answer: 1,
    explanation:
      'To avoid wrap-around ambiguity when ACKs are lost, Go-Back-N requires N <= 2^m - 1. For m = 3, maximum N = 2^3 - 1 = 7.',
  },
  {
    id: 8,
    topic: 'Lost ACK Resilience',
    question:
      'Sender transmits Frames 0, 1, 2. Receiver gets all three and sends ACK 1, ACK 2, ACK 3. If ACK 1 is lost but ACK 2 arrives before timeout, what happens?',
    options: [
      'Sender must retransmit Frame 0',
      'Sender discards ACK 2 as out of order',
      'Cumulative ACK 2 acknowledges both Frame 0 and Frame 1, sliding base to 2',
      'Receiver enters deadlock',
    ],
    answer: 2,
    explanation:
      'Because ACKs are cumulative, receiving ACK 2 confirms delivery of both Frame 0 and Frame 1, advancing the sender window smoothly without retransmission.',
  },
  {
    id: 9,
    topic: 'Protocol Comparison',
    question:
      'Which ARQ protocol wastes the LEAST bandwidth when packet loss occurs in a large window?',
    options: ['Stop-and-Wait ARQ', 'Go-Back-N ARQ', 'Selective Repeat ARQ', 'Pure ALOHA'],
    answer: 2,
    explanation:
      'Selective Repeat ARQ buffers out-of-order frames at the receiver and retransmits only the specific lost frame, whereas Go-Back-N retransmits the entire unACKed window.',
  },
  {
    id: 10,
    topic: 'Protocol Efficiency',
    question:
      'If 10 unique frames are successfully delivered but 15 total frame transmissions occurred due to 5 retransmissions, what is the transmission efficiency?',
    options: ['50.0%', '66.7%', '75.0%', '150.0%'],
    answer: 1,
    explanation:
      'Efficiency (Goodput / Total Transmissions) = 10 / 15 = 66.7%. Minimizing retransmissions keeps efficiency close to 100%.',
  },
  {
    id: 11,
    topic: 'Window Movement',
    question:
      'In Go-Back-N with Window Size N = 4, base = 2, and nextSeqNum = 6, can the sender transmit Frame 6 right now?',
    options: [
      'Yes, because Frame 6 is less than 10',
      'No, because the window [2, 3, 4, 5] is completely full (4 unACKed frames)',
      'Yes, if Frame 2 was retransmitted',
      'Only if the receiver sends a NACK',
    ],
    answer: 1,
    explanation:
      'The sender can only transmit when nextSeqNum < base + N. Since 6 is not less than 2 + 4 = 6, the window is full until an ACK advances base.',
  },
  {
    id: 12,
    topic: 'Real-World Tradeoff',
    question:
      'Why does increasing Window Size N improve throughput on high-latency channels when loss rate is low?',
    options: [
      'It reduces the physical speed of light delay',
      'It allows more frames to be pipelined in flight during one Round-Trip Time (RTT)',
      'It eliminates the need for sequence numbers',
      'It disables the retransmission timer',
    ],
    answer: 1,
    explanation:
      'Pipelining fills the bandwidth-delay product (BDP) of the link, keeping the channel busy rather than idling while waiting for ACKs.',
  },
];

export default function Quiz() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);

  const q = QUESTIONS[currentIdx];
  const score = answers.filter((a) => a.correct).length;

  const handleSelect = (optIdx) => {
    if (selectedIdx !== null) return; // Lock once answered
    setSelectedIdx(optIdx);
    const isCorrect = optIdx === q.answer;
    setAnswers((prev) => [
      ...prev,
      { id: q.id, topic: q.topic, selected: optIdx, correct: isCorrect },
    ]);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= QUESTIONS.length) {
      setFinished(true);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  const handleRetake = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / QUESTIONS.length) * 100);
    const grade =
      pct >= 90 ? 'Outstanding Mastery!' : pct >= 70 ? 'Great Job!' : 'Keep Practicing!';

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="glass-card rounded-2xl p-6 sm:p-8 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{grade}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You completed the SLIDEFLOW Sliding Window & Go-Back-N ARQ Assessment.
          </p>

          <div className="inline-flex items-baseline gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-navy-900 border border-slate-200 dark:border-slate-700">
            <span className="text-4xl font-extrabold font-mono text-cyan-500">{score}</span>
            <span className="text-lg font-mono text-slate-400">/ {QUESTIONS.length}</span>
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-500">
              {pct}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left pt-4">
            {QUESTIONS.map((item, idx) => {
              const res = answers[idx];
              const ok = res?.correct;
              return (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                    ok
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  <span className="font-medium truncate">
                    Q{idx + 1}: {item.topic}
                  </span>
                  {ok ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>

          <div className="pt-4">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/25 hover:brightness-110 transition"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Progress Header */}
      <div className="glass-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-cyan-500" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Interactive Networking Quiz
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-navy-900">
              Question {currentIdx + 1} / {QUESTIONS.length}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500 font-bold">
              Score: {score}
            </span>
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-navy-950 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-300"
            style={{ width: `${((currentIdx + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 mb-2">
            Topic: {q.topic}
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {q.question}
          </h3>
        </div>

        <div className="space-y-2.5">
          {q.options.map((opt, idx) => {
            const answered = selectedIdx !== null;
            const isSelected = selectedIdx === idx;
            const isCorrect = idx === q.answer;

            let btnStyle =
              'bg-slate-50 dark:bg-navy-900/70 border-slate-200 dark:border-slate-700 hover:border-blue-500';
            if (answered) {
              if (isCorrect) {
                btnStyle =
                  'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-semibold';
              } else if (isSelected && !isCorrect) {
                btnStyle =
                  'bg-rose-500/15 border-rose-500 text-rose-700 dark:text-rose-300';
              } else {
                btnStyle = 'opacity-60 bg-slate-50 dark:bg-navy-900/40 border-slate-200 dark:border-slate-800';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleSelect(idx)}
                disabled={answered}
                className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm transition flex items-center justify-between gap-3 ${btnStyle}`}
              >
                <span className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-navy-950 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </span>
                {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                {answered && isSelected && !isCorrect && (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & Explanation */}
        {selectedIdx !== null && (
          <div
            className={`rounded-xl p-4 border text-xs sm:text-sm space-y-1.5 ${
              selectedIdx === q.answer
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
            }`}
          >
            <p className="font-bold">
              {selectedIdx === q.answer ? 'Correct Answer!' : 'Not quite right.'}
            </p>
            <p className="leading-relaxed opacity-90">{q.explanation}</p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition"
              >
                {currentIdx + 1 >= QUESTIONS.length ? 'View Final Results' : 'Next Question'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
