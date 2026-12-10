let cachedPlasterDataUrl: string | undefined;

/**
 * Generates a warm luxury cream lime-plaster swatch preview image.
 */
export function getWarmPlasterDataUrl(): string | undefined {
  if (cachedPlasterDataUrl) return cachedPlasterDataUrl;
  if (typeof document === 'undefined') return undefined;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#e7dac4';
    ctx.fillRect(0, 0, size, size);

    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 65; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 45 + rand() * 85;
      const isWarm = rand() > 0.45;
      const alpha = 0.025 + rand() * 0.03;
      const tone = isWarm
        ? `rgba(214, 198, 172, ${alpha})`
        : `rgba(244, 235, 218, ${alpha})`;

      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          const cx = x + ox;
          const cy = y + oy;
          if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) continue;
          const grad = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
          grad.addColorStop(0, tone);
          grad.addColorStop(1, 'rgba(231, 218, 196, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  try {
    cachedPlasterDataUrl = canvas.toDataURL('image/jpeg', 0.85);
    return cachedPlasterDataUrl;
  } catch {
    return undefined;
  }
}
