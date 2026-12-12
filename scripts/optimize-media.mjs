import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import sharp from 'sharp';

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const PHOTOS_DIR = path.join(PUBLIC_DIR, 'photos');
const VIDEOS_DIR = path.join(PUBLIC_DIR, 'videos');

const REFERENCED_VIDEOS = [
  'IMG_4890',
  'IMG_4894',
  'IMG_4896',
  'IMG_4898',
  'IMG_4904',
  'IMG_4905',
  'IMG_4907',
  'IMG_4908',
  'IMG_4910',
  'IMG_4911',
  'IMG_4925',
];

function photoBaseName(filename) {
  return filename
    .replace(/\.JPG\.jpeg$/i, '')
    .replace(/\.jpeg$/i, '')
    .replace(/\.jpg$/i, '');
}

async function optimizePhotos() {
  sharp.cache(false);
  const entries = await fs.readdir(PHOTOS_DIR, { withFileTypes: true });
  const jpegs = entries.filter(
    (entry) => entry.isFile() && /\.(jpeg|jpg)$/i.test(entry.name)
  );

  let totalBefore = 0;
  let totalAfter = 0;

  for (const entry of jpegs) {
    const srcPath = path.join(PHOTOS_DIR, entry.name);
    const base = photoBaseName(entry.name);
    const outPath = path.join(PHOTOS_DIR, `${base}.webp`);

    const srcStat = await fs.stat(srcPath);
    totalBefore += srcStat.size;
    const inputBuffer = await fs.readFile(srcPath);

    // Generate og-preview.jpg from storefront facade photo before removing source
    if (base === 'IMG_4845') {
      const ogPath = path.join(PUBLIC_DIR, 'og-preview.jpg');
      await sharp(inputBuffer)
        .rotate()
        .resize(1200, 630, { fit: 'cover', position: 'center' })
        .jpeg({ quality: 84, progressive: true, mozjpeg: true })
        .toFile(ogPath);
    }

    await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1440, height: 1440, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toFile(outPath);

    const outStat = await fs.stat(outPath);
    if (outStat.size <= 0) {
      throw new Error(`Generated empty WebP: ${outPath}`);
    }
    totalAfter += outStat.size;
    await fs.unlink(srcPath);
  }

  // Generate apple-touch-icon.png from favicon.svg
  const faviconSvg = path.join(PUBLIC_DIR, 'favicon.svg');
  try {
    await fs.access(faviconSvg);
    await sharp(faviconSvg)
      .resize(180, 180)
      .png({ compressionLevel: 9 })
      .toFile(path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  } catch {
    // favicon.svg optional
  }

  return { count: jpegs.length, totalBefore, totalAfter };
}

async function optimizeVideos() {
  if (!ffmpegPath) {
    throw new Error('ffmpeg-static binary not found');
  }
  await fs.mkdir(VIDEOS_DIR, { recursive: true });

  let totalBefore = 0;
  let totalAfter = 0;
  let converted = 0;

  for (const base of REFERENCED_VIDEOS) {
    const srcPath = path.join(PUBLIC_DIR, `${base}.mov`);
    const outPath = path.join(VIDEOS_DIR, `${base}.mp4`);

    try {
      const srcStat = await fs.stat(srcPath);
      totalBefore += srcStat.size;
    } catch {
      console.warn(`Skipping missing video: ${srcPath}`);
      continue;
    }

    await execFileAsync(ffmpegPath, [
      '-y',
      '-i',
      srcPath,
      '-vf',
      "scale='if(gte(iw,ih),min(1280,iw),-2)':'if(gte(iw,ih),-2,min(1280,ih))'",
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-profile:v',
      'high',
      '-level',
      '4.1',
      '-crf',
      '26',
      '-preset',
      'medium',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '96k',
      outPath,
    ]);

    const outStat = await fs.stat(outPath);
    if (outStat.size <= 0) {
      throw new Error(`Generated empty MP4: ${outPath}`);
    }
    totalAfter += outStat.size;
    converted += 1;
  }

  // Remove raw .mov and duplicate root .jpeg files from public/ root
  const rootEntries = await fs.readdir(PUBLIC_DIR, { withFileTypes: true });
  let removedBytes = 0;
  let removedCount = 0;
  for (const entry of rootEntries) {
    if (!entry.isFile()) continue;
    if (/^IMG_.*\.(mov|jpeg|jpg)$/i.test(entry.name)) {
      const filePath = path.join(PUBLIC_DIR, entry.name);
      const st = await fs.stat(filePath);
      removedBytes += st.size;
      removedCount += 1;
      await fs.unlink(filePath);
    }
  }

  return { converted, totalBefore, totalAfter, removedCount, removedBytes };
}

async function main() {
  const photos = await optimizePhotos();
  console.log(
    `Photos: ${photos.count} converted (${(photos.totalBefore / 1048576).toFixed(2)} MB -> ${(photos.totalAfter / 1048576).toFixed(2)} MB)`
  );

  const videos = await optimizeVideos();
  console.log(
    `Videos: ${videos.converted} converted to H.264 MP4 (${(videos.totalBefore / 1048576).toFixed(2)} MB -> ${(videos.totalAfter / 1048576).toFixed(2)} MB); cleaned ${videos.removedCount} raw root media files (${(videos.removedBytes / 1048576).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
