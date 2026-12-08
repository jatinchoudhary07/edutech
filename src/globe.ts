/* The globe on the destinations page. It is still until the page is scrolled,
   then it turns, and the plane flies round its ring, in step with the scroll. */

const WORLD = new URL('../assets/destinations/world.webp', import.meta.url).href;

// Drawing space; the canvas scales this to whatever size it is shown at.
const W = 640;
const H = 420;
const CX = W / 2;
const CY = H / 2;
const R = 204;
const RING = { rx: 286, ry: 80, tilt: (-9 * Math.PI) / 180, y: 12 };

const TILT = (28 * Math.PI) / 180; // latitude facing the viewer
const START_LON = 55; // longitude facing the viewer at rest: the countries on the cards
const DEG_PER_PX = 0.22;

export function initGlobe(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#destGlobe');
  const section = canvas?.closest('section');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !section || !ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const land = document.createElement('canvas');
  const landCtx = land.getContext('2d')!;
  let map: ImageData | null = null;
  let frame: ImageData | null = null;
  // For each pixel of the globe: where it is in `frame`, its map row and its longitude.
  let lookup: { at: number; row: number; lon: number }[] = [];
  let scale = 1;

  const prepare = (): void => {
    const width = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
    if (!width || !map) return;
    canvas.width = width;
    canvas.height = Math.round((width * H) / W);
    scale = width / W;

    const size = Math.ceil(R * 2 * scale);
    land.width = land.height = size;
    frame = landCtx.createImageData(size, size);
    lookup = [];
    const half = size / 2;
    for (let py = 0; py < size; py++) {
      for (let px = 0; px < size; px++) {
        const x = (px + 0.5 - half) / half;
        const y = (half - py - 0.5) / half;
        const z2 = 1 - x * x - y * y;
        if (z2 < 0) continue;
        const z = Math.sqrt(z2);
        const lat = Math.asin(z * Math.sin(TILT) + y * Math.cos(TILT));
        const lon = Math.atan2(x, z * Math.cos(TILT) - y * Math.sin(TILT));
        lookup.push({
          at: (py * size + px) * 4,
          row: Math.min(map.height - 1, Math.floor((0.5 - lat / Math.PI) * map.height)),
          lon: (lon * 180) / Math.PI
        });
      }
    }
  };

  const drawPlane = (angle: number): void => {
    const { rx, ry, tilt } = RING;
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    const ex = rx * Math.cos(angle);
    const ey = ry * Math.sin(angle);
    const x = CX + ex * cos - ey * sin;
    const y = CY + RING.y + ex * sin + ey * cos;
    // Direction of travel along the ring.
    const dx = -rx * Math.sin(angle);
    const dy = ry * Math.cos(angle);
    const heading = Math.atan2(dx * sin + dy * cos, dx * cos - dy * sin);

    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = 'rgba(30, 45, 100, 0.2)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.rotate(heading + Math.PI / 2); // the icon points up
    ctx.scale(1.15, 1.15);
    ctx.translate(-12, -12);
    ctx.fillStyle = '#3d7a70';
    ctx.fill(new Path2D('M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z'));
    ctx.restore();
  };

  const draw = (): void => {
    if (!map || !frame) return;
    // 0 when the page is lined up with the screen.
    const scrolled = reduced ? 0 : -section.getBoundingClientRect().top;
    const turn = START_LON + scrolled * DEG_PER_PX;

    const source = map.data;
    const target = frame.data;
    for (const p of lookup) {
      const u = (((p.lon + turn + 180) % 360) + 360) % 360;
      const from = (p.row * map.width + Math.floor((u / 360) * map.width)) * 4;
      target[p.at] = source[from];
      target[p.at + 1] = source[from + 1];
      target[p.at + 2] = source[from + 2];
      target[p.at + 3] = source[from + 3];
    }
    landCtx.putImageData(frame, 0, 0);

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // The ring goes round the planet: the far half is drawn first, so the globe
    // covers it, and the near half is drawn on top afterwards.
    const flight = Math.PI - 0.05 + (scrolled * DEG_PER_PX * Math.PI) / 180;
    const behind = Math.sin(flight) < 0;
    const drawRing = (from: number, to: number): void => {
      ctx.strokeStyle = '#aabfec';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(CX, CY + RING.y, RING.rx, RING.ry, RING.tilt, from, to);
      ctx.stroke();
    };
    drawRing(Math.PI, Math.PI * 2);
    if (behind) drawPlane(flight);

    const sea = ctx.createRadialGradient(CX - 46, CY - 80, 0, CX - 46, CY - 80, R * 1.55);
    sea.addColorStop(0, '#ffffff');
    sea.addColorStop(0.6, '#dbe5fb');
    sea.addColorStop(1, '#b6c8f1');
    ctx.fillStyle = sea;
    ctx.beginPath();
    ctx.arc(CX, CY, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.clip();
    ctx.drawImage(land, CX - R, CY - R, R * 2, R * 2);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawRing(0, Math.PI);
    if (!behind) drawPlane(flight);
  };

  let queued = false;
  const schedule = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const box = section.getBoundingClientRect();
      if (box.bottom > 0 && box.top < window.innerHeight) draw();
    });
  };

  const image = new Image();
  image.onload = () => {
    const sheet = document.createElement('canvas');
    sheet.width = image.width;
    sheet.height = image.height;
    const sheetCtx = sheet.getContext('2d')!;
    sheetCtx.drawImage(image, 0, 0);
    map = sheetCtx.getImageData(0, 0, sheet.width, sheet.height);
    prepare();
    draw();
    new ResizeObserver(() => {
      prepare();
      draw();
    }).observe(canvas);
    if (!reduced) window.addEventListener('scroll', schedule, { passive: true });
  };
  image.src = WORLD;
}
