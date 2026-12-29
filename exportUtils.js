import { jsPDF } from 'jspdf';
import { computeSimulationMetrics } from './metrics';

/**
 * Download live event log as CSV.
 */
export function exportEventLogCSV(logs, config) {
  const header = ['Event_ID', 'Sim_Time_ms', 'Event_Type', 'Description'];
  const rows = logs.map((log) => [
    log.id,
    log.timeMs,
    log.type,
    `"${String(log.message).replace(/"/g, '""')}"`,
  ]);

  const meta = [
    `# SLIDEFLOW Go-Back-N ARQ Event Log`,
    `# TotalFrames=${config.totalFrames}, WindowSize=${config.windowSize}, Timeout=${config.timeoutDuration}ms`,
    '',
  ];

  const csvContent = [...meta, header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `slideflow-event-log-${Date.now()}.csv`);
}

/**
 * Generate and download a structured PDF simulation report using jsPDF.
 */
export function exportSimulationPDF(state) {
  const doc = new jsPDF();
  const m = computeSimulationMetrics(state);
  const { config } = state;

  // Header Banner
  doc.setFillColor(10, 17, 36);
  doc.rect(0, 0, 210, 34, 'F');
  doc.setTextColor(56, 189, 248);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('SLIDEFLOW — Simulation Report', 14, 16);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Go-Back-N ARQ Sliding Window Protocol | Computer Networks Project', 14, 24);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

  // Configuration Section
  let y = 46;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Simulation Parameters', 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const params = [
    [`Total Frames: ${config.totalFrames}`, `Sliding Window Size (N): ${config.windowSize}`],
    [`Frame Delay: ${config.frameDelay} ms`, `ACK Delay: ${config.ackDelay} ms`],
    [`Timeout Duration: ${config.timeoutDuration} ms`, `Loss Mode: ${config.lossMode.toUpperCase()}`],
    [
      `Loss Config: ${
        config.lossMode === 'manual'
          ? `Frames [${config.manualLossFrames.join(', ') || 'None'}]`
          : config.lossMode === 'random'
          ? `${config.lossProbability}%`
          : 'Error-Free'
      }`,
      `Simulation Status: ${state.completed ? 'Completed' : state.status.toUpperCase()}`,
    ],
  ];

  params.forEach(([left, right]) => {
    doc.text(left, 16, y);
    doc.text(right, 110, y);
    y += 6.5;
  });

  // Metrics Section
  y += 6;
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Performance Metrics', 14, y);
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const metricPairs = [
    [`Total Transmissions: ${m.framesSent}`, `Original Frames Sent: ${m.originalSent}`],
    [`Frames Received (In-Order): ${m.framesReceived}`, `Retransmitted Frames: ${m.retransmittedFrames}`],
    [`Frames Lost: ${m.framesLost}`, `Out-of-Order Rejected: ${m.outOfOrderRejected}`],
    [`ACKs Generated / Received: ${m.acksGenerated} / ${m.acksReceived}`, `Timeout Events: ${m.timeouts}`],
    [`Protocol Efficiency: ${m.efficiency}%`, `Total Sim Time: ${m.totalTimeSec} s`],
  ];

  metricPairs.forEach(([left, right]) => {
    doc.text(left, 16, y);
    doc.text(right, 110, y);
    y += 6.5;
  });

  // Recent Events Log
  y += 8;
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Protocol Event Trace (Latest Events)', 14, y);
  y += 7;

  doc.setFontSize(8.5);
  doc.setFont('courier', 'normal');
  const slice = state.logs.slice(-32);
  for (const entry of slice) {
    if (y > 276) {
      doc.addPage();
      y = 18;
    }
    const line = `[${String(entry.timeMs).padStart(5, ' ')}ms] [${entry.type}] ${entry.message}`;
    const wrapped = doc.splitTextToSize(line, 182);
    doc.text(wrapped, 14, y);
    y += wrapped.length * 4.5;
  }

  // Footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(100, 116, 139);
  doc.text(
    'Government Engineering College, Hassan — Dept. of CSE (2026-27) | Guide: Prof. Kiran M P',
    14,
    290
  );

  doc.save(`slideflow-gbn-report-${Date.now()}.pdf`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
