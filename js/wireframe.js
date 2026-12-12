// Project the wrist, bearing races and two hinged jaws through one camera.
export function drawClaw(canvas, time, grip) {
  const ctx = canvas.getContext('2d');
  const dark = document.documentElement.dataset.cabinetTheme === 'dark';
  const line = dark ? '#ffe2a5' : '#312a21';
  const accent = dark ? '#ffae53' : '#963f0d';
  const roll = .48 * Math.cos(time);
  const yaw = .34 * Math.sin(time);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(220, 152);
  ctx.rotate(-.21);
  ctx.scale(2.25, 2.25);
  ctx.lineJoin = 'round';

  const project = ([x,y,z]) => {
    const depth = y * sr + z * cr;
    const k = 380 / (380 + depth * cy - x * sy);
    return [(x * cy + depth * sy) * k, (y * cr - z * sr) * k];
  };
  function trace(points, color = line, opacity = 1, width = 1, loop = false) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...project(p));
    if (loop) ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = opacity;
    ctx.stroke();
  }
  function shell(back, front, color = line, stride = 1) {
    trace(back, color, .48, .75, true);
    back.forEach((p, i) => {
      if (!(i % stride)) trace([p, front[i]], color, .7, .8);
    });
    trace(front, color, 1, 1.4, true);
  }
  function circle(fn) {
    return Array.from({length: 24}, (_, i) => fn(Math.cos(i*Math.PI/12), Math.sin(i*Math.PI/12)));
  }
  const ring = (x, r) => circle((a,b) => [x, r*a, r*b]);
  const extrude = (points, depth) => shell(...[depth,-depth].map(z => points.map(([x,y]) => [x,y,z])));
  trace([[-90,0,0],[90,0,0]], accent, .4, .65);
  shell(ring(-82,17),ring(-74,17),accent,2);
  shell(ring(-74,10),ring(-40,10),line,3);
  shell(ring(-64,14),ring(-59,14),line,4);
  shell(ring(-44,18),ring(-39,18),accent,3);
  extrude([[-39,-13],[-25,-22],[1,-22],[10,-12],[10,12],[1,22],[-25,22],[-39,13]],14);
  for (const s of [-1,1]) {
    const theta = -.165 * grip;
    const jaw = [[-7,-5],[0,7],[28,26],[56,25],[76,9],[80,0],[71,2],[53,14],[31,14],[6,-6]];
    extrude(jaw.map(([x,y]) => [x*Math.cos(theta)-y*Math.sin(theta),
      s*(14+x*Math.sin(theta)+y*Math.cos(theta))]), 9);
    for (const r of [7,3]) trace(circle((a,b)=>[a*r,14*s+b*r,-15]),accent,1,1.5,true);
    trace([[-32,s*8,-15],[-23,s*14,-15],[-13,s*14,-15]],accent,1,1.2);
  }
  ctx.restore();
}
