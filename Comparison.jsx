import React, { useState, useMemo } from 'react';
import { GitCompare, CheckCircle2, XCircle, Play } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const PROTOCOLS = [
  {
    name: 'Stop-and-Wait ARQ',
    badge: 'Simplest',
    accent: 'amber',
    senderWindow: '1',
    receiverWindow: '1',
    ackType: 'Individual ACK',
    retransmission: 'Retransmits single unACKed frame on timeout',
    sequenceSpace: '2 (1-bit: 0, 1)',
    principle:
      'Sender transmits 1 frame and waits idle until its ACK returns before sending the next frame.',
    pros: [
      'Extremely simple logic and minimal memory overhead',
      'Requires only a 1-bit sequence number',
      'Zero out-of-order buffering needed',
    ],
    cons: [
      'Very poor channel utilization on high-latency links',
      'Bandwidth wasted waiting an entire RTT per frame',
    ],
  },
  {
    name: 'Go-Back-N ARQ',
    badge: 'Main Simulator Focus',
    accent: 'blue',
    senderWindow: 'N (up to 2^m - 1)',
    receiverWindow: '1',
    ackType: 'Cumulative ACK',
    retransmission: 'Retransmits lost frame and all subsequent N-1 frames in window',
    sequenceSpace: 'N + 1 (at least)',
    principle:
      'Sender pipelines up to N frames continuously; receiver accepts only in-order frames and discards out-of-order arrivals.',
    pros: [
      'High throughput via continuous frame pipelining',
      'Cumulative ACKs tolerate occasional lost ACKs',
      'Simple receiver (no out-of-order buffer required)',
    ],
    cons: [
      'Wastes bandwidth by re-sending correctly received post-loss frames',
      'Performance degrades on high error-rate links with large N',
    ],
  },
  {
    name: 'Selective Repeat ARQ',
    badge: 'Highest Efficiency',
    accent: 'emerald',
    senderWindow: 'N (up to 2^(m-1))',
    receiverWindow: 'N (same as Sender)',
    ackType: 'Individual / Selective ACK',
    retransmission: 'Retransmits ONLY the specific lost or corrupted frame',
    sequenceSpace: '2N (at least)',
    principle:
      'Both sender and receiver maintain windows of size N. Receiver buffers out-of-order frames and acknowledges each valid frame individually.',
    pros: [
      'Maximum link efficiency even under frequent packet loss',
      'Never wastes bandwidth re-sending intact frames',
    ],
    cons: [
      'Complex sorting & buffering logic at the receiver',
      'Requires individual timers per frame and 2× sequence number space',
    ],
  },
];

export default function Comparison({ onNavigate }) {
  const [errorProb, setErrorProb] = useState(10); // %
  const [windowN, setWindowN] = useState(5);

  // Standard textbook ARQ utilization curves across propagation-to-tx ratio `a`
  const chartData = useMemo(() => {
    const p = errorProb / 100;
    const rows = [];
    for (let a = 0.5; a <= 6; a += 0.5) {
      const stopAndWait = ((1 - p) / (1 + 2 * a)) * 100;
      const gbnNumerator = Math.min(windowN, 1 + 2 * a) * (1 - p);
      const gbnDenom = (1 + 2 * a) * (1 - p + windowN * p);
      const goBackN = Math.min(100, (gbnNumerator / gbnDenom) * 100);
      const selectiveRepeat = Math.min(
        100,
        ((Math.min(windowN, 1 + 2 * a) * (1 - p)) / (1 + 2 * a)) * 100
      );

      rows.push({
        a: `a=${a}`,
        stopAndWait: Number(stopAndWait.toFixed(1)),
        goBackN: Number(goBackN.toFixed(1)),
        selectiveRepeat: Number(selectiveRepeat.toFixed(1)),
      });
    }
    return rows;
  }, [errorProb, windowN]);

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-cyan-500" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              ARQ Protocol Comparison
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Educational comparison of Stop-and-Wait, Go-Back-N, and Selective Repeat ARQ.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md hover:brightness-110 transition"
        >
          <Play className="w-3.5 h-3.5" />
          Simulate Go-Back-N Live
        </button>
      </div>

      {/* 3 Protocol Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {PROTOCOLS.map((proto) => (
          <div
            key={proto.name}
            className={`glass-card rounded-2xl p-5 flex flex-col gap-4 ${
              proto.accent === 'blue' ? 'ring-2 ring-blue-500/40' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{proto.name}</h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  proto.accent === 'blue'
                    ? 'bg-blue-500/20 text-blue-500'
                    : proto.accent === 'emerald'
                    ? 'bg-emerald-500/20 text-emerald-500'
                    : 'bg-amber-500/20 text-amber-500'
                }`}
              >
                {proto.badge}
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {proto.principle}
            </p>

            <div className="rounded-xl p-3 bg-slate-100 dark:bg-navy-900/80 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Sender Window:</span>
                <span className="font-bold">{proto.senderWindow}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">Receiver Window:</span>
                <span className="font-bold">{proto.receiverWindow}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-sans">ACK Mechanism:</span>
                <span className="font-bold text-cyan-500">{proto.ackType}</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-emerald-600 dark:text-emerald-400">Advantages</p>
              <ul className="space-y-1">
                {proto.pros.map((p) => (
                  <li key={p} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    {p}
                  </li>
                ))}
              </ul>

              <p className="font-semibold text-rose-600 dark:text-rose-400 pt-1">Disadvantages</p>
              <ul className="space-y-1">
                {proto.cons.map((c) => (
                  <li key={c} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300">
                    <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Matrix Table */}
      <div className="glass-card rounded-2xl p-5 overflow-x-auto">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
          Side-by-Side Protocol Specification Matrix
        </h3>
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[11px]">
              <th className="py-2.5 px-3">Feature</th>
              <th className="py-2.5 px-3">Stop-and-Wait ARQ</th>
              <th className="py-2.5 px-3 text-blue-500">Go-Back-N ARQ</th>
              <th className="py-2.5 px-3">Selective Repeat ARQ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            <tr>
              <td className="py-2.5 px-3 font-semibold">Sender Window Size</td>
              <td className="py-2.5 px-3 font-mono">1</td>
              <td className="py-2.5 px-3 font-mono text-blue-500 font-bold">N</td>
              <td className="py-2.5 px-3 font-mono">N</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold">Receiver Window Size</td>
              <td className="py-2.5 px-3 font-mono">1</td>
              <td className="py-2.5 px-3 font-mono text-blue-500 font-bold">1</td>
              <td className="py-2.5 px-3 font-mono">N</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold">Min Sequence Numbers</td>
              <td className="py-2.5 px-3 font-mono">2</td>
              <td className="py-2.5 px-3 font-mono text-blue-500 font-bold">N + 1</td>
              <td className="py-2.5 px-3 font-mono">2N</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold">Out-of-Order Handling</td>
              <td className="py-2.5 px-3">Not applicable</td>
              <td className="py-2.5 px-3">Discarded immediately</td>
              <td className="py-2.5 px-3">Buffered & sorted</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold">Retransmission Scope</td>
              <td className="py-2.5 px-3">Single lost frame</td>
              <td className="py-2.5 px-3">Entire unACKed window (N frames)</td>
              <td className="py-2.5 px-3">Only erroneous/lost frame</td>
            </tr>
            <tr>
              <td className="py-2.5 px-3 font-semibold">Receiver Complexity</td>
              <td className="py-2.5 px-3">Low</td>
              <td className="py-2.5 px-3">Low</td>
              <td className="py-2.5 px-3">High (Sorting + Timers)</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Theoretical Utilization Explorer Chart */}
      <div className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Theoretical Link Utilization vs Propagation Ratio (a = T_prop / T_frame)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust frame error rate and window size N to compare theoretical efficiency across all 3 ARQ protocols.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-slate-500">Error Prob (p):</span>
              <input
                type="range"
                min={0}
                max={30}
                value={errorProb}
                onChange={(e) => setErrorProb(Number(e.target.value))}
                className="accent-rose-500"
              />
              <span className="font-mono font-bold text-rose-500">{errorProb}%</span>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-slate-500">Window N:</span>
              <input
                type="range"
                min={2}
                max={10}
                value={windowN}
                onChange={(e) => setWindowN(Number(e.target.value))}
                className="accent-cyan-500"
              />
              <span className="font-mono font-bold text-cyan-500">{windowN}</span>
            </label>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="a" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit="%" domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(11, 19, 43, 0.94)',
                  borderColor: 'rgba(56, 189, 248, 0.3)',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="stopAndWait"
                name="Stop-and-Wait ARQ"
                stroke="#f59e0b"
                strokeWidth={2.5}
              />
              <Line
                type="monotone"
                dataKey="goBackN"
                name={`Go-Back-N ARQ (N=${windowN})`}
                stroke="#3b82f6"
                strokeWidth={3}
              />
              <Line
                type="monotone"
                dataKey="selectiveRepeat"
                name={`Selective Repeat (N=${windowN})`}
                stroke="#10b981"
                strokeWidth={2.5}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
