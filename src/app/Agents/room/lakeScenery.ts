type Context = CanvasRenderingContext2D;

// The flock stays above the hills and clears the spire in the right pane.
const flock = [
  { offset: 0, height: 0, span: 7.1, phase: 0 },
  { offset: 21, height: -7, span: 5.6, phase: 2.1 },
  { offset: 38, height: 5, span: 6.2, phase: 4.6 },
];

export function drawBirds(ctx: Context, time: number) {
  const lead = 352 + ((time * 31 + 163) % 935);
  if (lead > 985) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(375, 76, 172, 62);
  ctx.rect(562, 76, 176, 62);
  ctx.rect(753, 82, 179, 56);
  ctx.clip();
  ctx.fillStyle = "#34465dd9";
  for (const bird of flock) {
    const x = lead - bird.offset + 3 * Math.sin(time * .9 + bird.phase);
    const y = 110 + bird.height + 3 * Math.sin(time * 1.3 + bird.phase)
      - 17 * Math.exp(-(((x - 834) / 87) ** 2));
    // Alternate short bursts of flapping with glides. The wingtips travel
    // further than the bent inner wings, which stay above the body.
    const beat = Math.sin(time * 15 + bird.phase);
    const effort = Math.max(0, Math.sin(time * 1.8 + bird.phase)) ** 2;
    const tip = -.23 + beat * effort * .76;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(.12 * Math.cos(time * 1.3 + bird.phase));
    ctx.scale(bird.span, bird.span);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, .09);
      ctx.quadraticCurveTo(side * .45, tip * .55 - .21, side, tip);
      ctx.quadraticCurveTo(side * .45, tip * .59 - .45, 0, -.05);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(.04, 0, .23, .096, -.12, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Balcony corners and rail heights measured in the original room artwork.
// The two visible faces meet at the slightly lower corner around x=831.
const levels = [
  { left: 817, right: 847, rail: 147.8 },
  { left: 816, right: 848, rail: 161.6 },
  { left: 814, right: 850, rail: 175.1 },
  { left: 813, right: 852, rail: 191.4 },
  { left: 806, right: 829, rail: 208.2 },
];
const visitors = [
  { floor: 0, x: 823, range: 2, coat: "#f0c998" },
  { floor: 1, x: 841, range: 4, coat: "#b2ccd4" },
  { floor: 2, x: 820, range: 3, coat: "#c24c34" },
  { floor: 2, x: 827, range: 0, coat: "#f4e3bb" },
  { floor: 3, x: 838, range: 5, coat: "#e6a45f" },
  { floor: 4, x: 818, range: 5, coat: "#9cc3c2" },
];

function railY(floor: number, x: number) {
  return levels[floor].rail - Math.abs(x - 831) * (.09 + floor * .012);
}

function drawVisitors(ctx: Context, time: number) {
  visitors.forEach(({ floor, x, range, coat }, i) => {
    const phase = time * (.36 + i * .027) + i * 2;
    const walk = Math.min(1, Math.max(-1, 1.18 * Math.sin(phase)));
    const bob = Math.abs(walk) < 1 && range ? .16 * Math.sin(time * 8 + i) : 0;
    const position = x + walk * range;
    ctx.save();
    ctx.translate(position, railY(floor, position));
    ctx.scale(1 + floor * .05, 1.1 + floor * .06);
    ctx.fillStyle = "#302a32";
    ctx.beginPath();
    ctx.arc(0, -3.15 + bob, .91, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#e1af83";
    const facing = Math.cos(phase) > 0 ? 1 : -1;
    ctx.fillRect(facing * .34 - .55, -3.14 + bob, 1.1, .9);
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-1.18, 0);
    ctx.quadraticCurveTo(-1.4, -2.48 + bob, 0, -2.35 + bob);
    ctx.quadraticCurveTo(1.4, -2.48 + bob, 1.18, 0);
    ctx.fill();
    // One visitor stays at the rail and occasionally points out over the lake.
    if (!range) {
      const lift = Math.max(0, Math.sin(time * .86)) ** 2;
      ctx.strokeStyle = coat;
      ctx.lineWidth = .84;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-.55, -1.7);
      ctx.lineTo(-1.1 - 1.5 * lift, -.55 - 2.7 * lift);
      ctx.stroke();
    }
    ctx.restore();
  });
}

function drawLanterns(ctx: Context, time: number) {
  ctx.fillStyle = "#ffbc69";
  ctx.shadowColor = "#ff8f38";
  ctx.shadowBlur = 5;
  levels.forEach(({ left, right }, floor) => {
    for (let x = left; x <= right; x += 4) {
      if (Math.abs(x - 832) < 1.5) continue;
      const phase = x * 1.34 + floor * 2;
      const pulse = Math.sin(time * (1.1 + .13 * floor) + phase);
      const glow = Math.sin(time * .64 + floor + x * .16);
      ctx.globalAlpha = .49 + .17 * pulse + .2 * glow;
      ctx.fillRect(x - .84, railY(floor, x) - 3.1, 1.68, 2.45);
    }
  });
}

export function drawPagoda(ctx: Context, time: number, dark: boolean) {
  ctx.save();
  if (dark) drawLanterns(ctx, time);
  else drawVisitors(ctx, time);
  ctx.restore();
}
