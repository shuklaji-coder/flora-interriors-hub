let cachedMarbleDataUrl: string | undefined;

/**
 * Generates a seamless, continuous honed Carrara marble slab preview image
 * with soft organic gray-taupe veining.
 */
export function getCarraraMarbleDataUrl(): string | undefined {
  if (cachedMarbleDataUrl) return cachedMarbleDataUrl;
  if (typeof document === 'undefined') return undefined;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#f4f1ea';
    ctx.fillRect(0, 0, size, size);

    let seed = 108;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    // Soft mineral clouds
    for (let i = 0; i < 36; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 55 + rand() * 95;
      const alpha = 0.03 + rand() * 0.04;
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) continue;
          const grad = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
          grad.addColorStop(0, `rgba(212, 206, 196, ${alpha})`);
          grad.addColorStop(1, 'rgba(244, 241, 234, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Subtle organic Carrara diagonal veins
    for (let v = 0; v < 18; v++) {
      const startX = rand() * size;
      const startY = rand() * size;
      const width = 0.8 + rand() * 2.2;
      const alpha = 0.09 + rand() * 0.14;
      ctx.strokeStyle =
        v % 4 === 0
          ? `rgba(176, 165, 146, ${alpha * 0.75})`
          : `rgba(155, 152, 148, ${alpha})`;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';

      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          ctx.beginPath();
          let px = startX + ox;
          let py = startY + oy;
          ctx.moveTo(px, py);
          const steps = 10;
          let localSeed = v * 97 + 13;
          for (let s = 0; s < steps; s++) {
            localSeed = (localSeed * 1664525 + 1013904223) % 4294967296;
            const n1 = (localSeed / 4294967296 - 0.5) * 34;
            px += 18 + (v % 3) * 6;
            py += 14 + n1;
            ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
    }
  }

  try {
    cachedMarbleDataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return cachedMarbleDataUrl;
  } catch {
    return undefined;
  }
}
