// Charts drawn with plain canvas — no library, no network. Each function
// takes a <canvas> and data, sizes it for the device pixel ratio, and draws.

function setupCanvas(canvas, heightCss) {
  const dpr = window.devicePixelRatio || 1;
  const widthCss = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = Math.round(widthCss * dpr);
  canvas.height = Math.round(heightCss * dpr);
  canvas.style.height = `${heightCss}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: widthCss, height: heightCss };
}

function font(size, weight = 600) {
  return `${weight} ${size}px -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`;
}

// A donut of spending by category. slices: [{name, color, value}]
export function drawDonut(canvas, slices) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) / 2 - 14;
  const inner = radius * 0.62;
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#5d6f66';
    ctx.font = font(14, 400);
    ctx.textAlign = 'center';
    ctx.fillText('No spending this month yet.', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    angle += sweep;
  }
  // Cut the hole and ring it.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.strokeStyle = '#fffdf8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#22302a';
  ctx.font = font(13, 400);
  ctx.textAlign = 'center';
  ctx.fillText('spent in month', cx, cy - 4);
  ctx.font = font(22, 700);
  ctx.fillText(`$${(total / 100).toLocaleString('en-US', { maximumFractionDigits: 0 })}`, cx, cy + 20);
}

// Grouped bars: income vs spending per month.
// months: [{label, income, spending}] in cents.
export function drawMonthBars(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const pad = { top: 14, right: 8, bottom: 30, left: 52 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spending]));
  const niceMax = Math.ceil(max / 100000) * 100000;
  ctx.clearRect(0, 0, width, height);
  // Gridlines and y labels.
  ctx.font = font(11, 400);
  ctx.fillStyle = '#5d6f66';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const value = (niceMax / 4) * i;
    const y = pad.top + plotH - (plotH * value) / niceMax;
    ctx.strokeStyle = i === 0 ? '#9aa89d' : '#e3e6dc';
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(width - pad.right, y);
    ctx.stroke();
    ctx.fillText(`$${Math.round(value / 100000)}k`, pad.left - 6, y + 4);
  }
  const groupW = plotW / months.length;
  const barW = Math.min(26, (groupW - 18) / 2);
  months.forEach((m, i) => {
    const gx = pad.left + i * groupW + groupW / 2;
    const incomeH = (plotH * m.income) / niceMax;
    const spendH = (plotH * m.spending) / niceMax;
    ctx.fillStyle = '#267350';
    ctx.fillRect(gx - barW - 2, pad.top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(gx + 2, pad.top + plotH - spendH, barW, spendH);
    ctx.fillStyle = '#22302a';
    ctx.font = font(12, 600);
    ctx.textAlign = 'center';
    ctx.fillText(m.label, gx, height - 10);
  });
}

// A simple line of the monthly net (income minus spending), in dollars.
export function drawNetLine(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas, 200);
  const pad = { top: 18, right: 14, bottom: 30, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const nets = months.map((m) => m.net / 100);
  const rawMax = Math.max(...nets, 0);
  const rawMin = Math.min(...nets, 0);
  // Headroom above the highest point so its value label never collides with
  // the axis label at the top of the plot.
  const max = rawMax + Math.max(200, (rawMax - rawMin) * 0.15);
  // Only pad below zero when the data actually goes negative.
  const min = rawMin < 0 ? rawMin - (rawMax - rawMin) * 0.05 : 0;
  const span = Math.max(1, max - min);
  const yFor = (v) => pad.top + plotH - ((v - min) / span) * plotH;
  const xFor = (i) => pad.left + (plotW * i) / Math.max(1, months.length - 1);
  ctx.clearRect(0, 0, width, height);
  // Zero line.
  ctx.strokeStyle = '#9aa89d';
  ctx.beginPath();
  ctx.moveTo(pad.left, yFor(0));
  ctx.lineTo(width - pad.right, yFor(0));
  ctx.stroke();
  ctx.font = font(11, 400);
  ctx.fillStyle = '#5d6f66';
  ctx.textAlign = 'right';
  ctx.fillText(`$${Math.round(max).toLocaleString('en-US')}`, pad.left - 6, yFor(max) + 4);
  ctx.fillText(`$${Math.round(min).toLocaleString('en-US')}`, pad.left - 6, yFor(min) + 4);
  // The line.
  ctx.strokeStyle = '#1d5c40';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  nets.forEach((v, i) => {
    if (i === 0) ctx.moveTo(xFor(i), yFor(v));
    else ctx.lineTo(xFor(i), yFor(v));
  });
  ctx.stroke();
  // Points and labels.
  months.forEach((m, i) => {
    ctx.beginPath();
    ctx.arc(xFor(i), yFor(nets[i]), 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf8';
    ctx.fill();
    ctx.strokeStyle = '#1d5c40';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#22302a';
    ctx.font = font(11, 600);
    // End labels align inward so they never clip off the canvas edge.
    ctx.textAlign = i === 0 ? 'left' : i === months.length - 1 ? 'right' : 'center';
    ctx.fillText(m.label, xFor(i), height - 10);
    const labelX = i === 0 ? xFor(i) + 2 : i === months.length - 1 ? xFor(i) - 2 : xFor(i);
    ctx.fillText(`$${Math.round(nets[i]).toLocaleString('en-US')}`, labelX, yFor(nets[i]) - 12);
  });
}
