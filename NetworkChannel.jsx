import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, XCircle, Zap, Wifi } from 'lucide-react';

export default function NetworkChannel({ simState, onDropPacket }) {
  const { inFlightFrames, inFlightAcks, recentChannelEffects, config } = simState;

  return (
    <div className="glass-card rounded-2xl p-4 sm:p-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Wifi className="w-4 h-4 text-cyan-500" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Full-Duplex Communication Channel (Interactive Topology)
          </h3>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Delay: <strong className="font-mono">{config.frameDelay}ms</strong> Data /{' '}
          <strong className="font-mono">{config.ackDelay}ms</strong> ACK •{' '}
          <span className="text-rose-500 font-medium">Click any in-flight packet to drop it!</span>
        </span>
      </div>

      {/* Topology + Channel Lanes */}
      <div className="relative rounded-2xl p-3 sm:p-4 bg-slate-100/90 dark:bg-navy-950/85 border border-slate-200 dark:border-blue-500/20 grid-bg space-y-4">
        {/* Forward Lane: Sender -> Receiver */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="flex items-center gap-1 text-blue-500 font-semibold">
              Sender <ArrowRight className="w-3 h-3" /> Forward Data Link
            </span>
            <span>Receiver</span>
          </div>

          <div className="relative h-12 rounded-xl bg-white/80 dark:bg-navy-900/90 border border-slate-200 dark:border-slate-700/80 flex items-center px-3 overflow-hidden">
            {/* Dashed fiber line */}
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-blue-400/35" />

            {/* Midpoint Network Router Icon */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-200/80 dark:bg-navy-800 border border-blue-500/30 flex items-center justify-center opacity-60 pointer-events-none">
              <div className="w-2 h-2 rounded-full bg-cyan-400" />
            </div>

            {/* In-Flight DATA Packets */}
            <AnimatePresence>
              {inFlightFrames.map((pkt) => {
                const leftPct = 4 + pkt.progress * 88;
                return (
                  <motion.button
                    key={pkt.id}
                    type="button"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    onClick={() => onDropPacket?.(pkt.id)}
                    title={`Click to manually drop Frame ${pkt.seq}`}
                    style={{ left: `${leftPct}%` }}
                    className={`absolute -translate-x-1/2 z-10 px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-white shadow-lg flex items-center gap-1 cursor-pointer hover:ring-2 hover:ring-rose-400 transition-shadow ${
                      pkt.isRetransmit
                        ? 'bg-gradient-to-r from-purple-600 to-fuchsia-600 shadow-purple-500/35'
                        : 'bg-gradient-to-r from-blue-600 to-cyan-500 shadow-blue-500/35'
                    }`}
                  >
                    <span>{pkt.isRetransmit ? `RETX F${pkt.seq}` : `FRM ${pkt.seq}`}</span>
                  </motion.button>
                );
              })}
            </AnimatePresence>

            {/* Channel Drop / Timeout Effects */}
            <AnimatePresence>
              {recentChannelEffects
                .filter((ef) => ef.type === 'frame-lost' || ef.type === 'timeout')
                .map((ef) => (
                  <motion.div
                    key={ef.id}
                    initial={{ scale: 0.6, opacity: 1 }}
                    animate={{ scale: 1.15, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ left: `${4 + ef.progress * 88}%` }}
                    className={`absolute -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold shadow ${
                      ef.type === 'timeout'
                        ? 'bg-amber-500 text-navy-950'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {ef.type === 'timeout' ? (
                      <Zap className="w-3 h-3" />
                    ) : (
                      <XCircle className="w-3 h-3" />
                    )}
                    {ef.label}
                  </motion.div>
                ))}
            </AnimatePresence>

            {inFlightFrames.length === 0 && recentChannelEffects.length === 0 && (
              <span className="mx-auto text-[11px] text-slate-400 font-mono">
                Channel idle — waiting for sender transmission
              </span>
            )}
          </div>
        </div>

        {/* Reverse Lane: Receiver -> Sender (ACKs) */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
            <span>Sender</span>
            <span className="flex items-center gap-1 text-emerald-500 font-semibold">
              <ArrowLeft className="w-3 h-3" /> Reverse ACK Channel
            </span>
          </div>

          <div className="relative h-12 rounded-xl bg-white/80 dark:bg-navy-900/90 border border-slate-200 dark:border-slate-700/80 flex items-center px-3 overflow-hidden">
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-emerald-400/35" />

            {/* In-Flight ACKs (moving Right -> Left) */}
            <AnimatePresence>
              {inFlightAcks.map((ack) => {
                const leftPct = 92 - ack.progress * 88;
                return (
                  <motion.button
                    key={ack.id}
                    type="button"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    onClick={() => onDropPacket?.(ack.id)}
                    title={`Click to drop ACK ${ack.ackNum}`}
                    style={{ left: `${leftPct}%` }}
                    className={`absolute -translate-x-1/2 z-10 px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-white shadow-lg cursor-pointer hover:ring-2 hover:ring-rose-400 ${
                      ack.isDuplicate
                        ? 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-500/30'
                        : 'bg-gradient-to-r from-emerald-500 to-teal-500 shadow-emerald-500/30'
                    }`}
                  >
                    {ack.isDuplicate ? `DUP ACK ${ack.ackNum}` : `ACK ${ack.ackNum}`}
                  </motion.button>
                );
              })}
            </AnimatePresence>

            <AnimatePresence>
              {recentChannelEffects
                .filter((ef) => ef.type === 'ack-lost')
                .map((ef) => (
                  <motion.div
                    key={ef.id}
                    initial={{ scale: 0.6, opacity: 1 }}
                    animate={{ scale: 1.15, opacity: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ left: `${92 - ef.progress * 88}%` }}
                    className="absolute -translate-x-1/2 z-20 flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-600 text-white shadow"
                  >
                    <XCircle className="w-3 h-3" />
                    {ef.label}
                  </motion.div>
                ))}
            </AnimatePresence>

            {inFlightAcks.length === 0 && (
              <span className="mx-auto text-[11px] text-slate-400 font-mono">
                No acknowledgements in transit
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
