import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const tooltipStyle = {
  backgroundColor: 'rgba(11, 19, 43, 0.94)',
  borderColor: 'rgba(56, 189, 248, 0.3)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export function TransmissionTimelineChart({ timeline }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={timeline} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="gradSent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradAcked" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
          <XAxis
            dataKey="timeSec"
            tickFormatter={(v) => `${v}s`}
            stroke="#94a3b8"
            fontSize={11}
          />
          <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area
            type="monotone"
            dataKey="sent"
            name="Total Transmissions"
            stroke="#3b82f6"
            fillOpacity={1}
            fill="url(#gradSent)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="acked"
            name="Frames Delivered"
            stroke="#10b981"
            fillOpacity={1}
            fill="url(#gradAcked)"
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="retransmitted"
            name="Retransmissions"
            stroke="#a855f7"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FrameBreakdownBarChart({ metrics }) {
  const data = [
    { name: 'Original Sent', count: metrics.originalSent, fill: '#3b82f6' },
    { name: 'Delivered', count: metrics.framesReceived, fill: '#10b981' },
    { name: 'ACKs Recv', count: metrics.acksReceived, fill: '#06b6d4' },
    { name: 'Retransmitted', count: metrics.retransmittedFrames, fill: '#a855f7' },
    { name: 'Lost', count: metrics.framesLost, fill: '#ef4444' },
    { name: 'Out-of-Order', count: metrics.outOfOrderRejected, fill: '#f59e0b' },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
          <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
          <YAxis stroke="#94a3b8" fontSize={11} allowDecimals={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="count" name="Frame Count" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WindowSizeComparisonChart({ data }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
          <XAxis dataKey="windowSize" stroke="#94a3b8" fontSize={11} />
          <YAxis yAxisId="left" stroke="#06b6d4" fontSize={11} unit="%" />
          <YAxis yAxisId="right" orientation="right" stroke="#a855f7" fontSize={11} unit="s" />
          <Tooltip contentStyle={tooltipStyle} />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="efficiency"
            name="Protocol Efficiency (%)"
            stroke="#06b6d4"
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="durationSec"
            name="Total Delivery Time (s)"
            stroke="#a855f7"
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
