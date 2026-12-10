import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, dedup, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MODELS_DIR = path.join(ROOT, 'public', 'assets', 'models');
const TEXTURES_DIR = path.join(ROOT, 'public', 'assets', 'textures');
const TMP_DIR = path.join(__dirname, '.tmp_resize');

fs.mkdirSync(TMP_DIR, { recursive: true });

// Target max embedded texture size per GLB category (cuts D3D11 Texture2D VRAM by ~75%)
const TARGET_SIZE_256 = new Set([
  'food_apple_01',
  'food_avocado_01',
  'lemon',
  'croissant',
  'wooden_spoon',
  'wooden_bowl_02',
]);

const TARGET_SIZE_512 = new Set([
  'brass_pot_01',
  'brass_pot_02',
  'brass_pan_01',
  'pot_enamel_01',
  'wooden_cutting_board',
  'tea_set_01',
  'jug_01',
  'wine_bottles_01',
  'wicker_basket_01',
  'wooden_bowl_01',
  'ceramic_vase_01',
  'ceramic_vase_02',
  'ceramic_vase_03',
  'ceramic_vase_04',
  'brass_vase_01',
  'brass_vase_02',
  'standing_picture_frame_01',
  'hanging_picture_frame_01',
  'hanging_picture_frame_02',
  'potted_plant_04',
  'planter_pot_clay',
  'throw_pillows_01',
  'side_table_01',
  'Ottoman_01',
  'desk_lamp_arm_01',
  'modern_ceiling_lamp_01',
  'Chandelier_02',
  'fern_02',
  'anthurium_botany_01',
  'calathea_orbifolia_01',
  'pachira_aquatica_01',
  'potted_plant_01',
  'potted_plant_02',
]);

// All remaining hero furniture models cap at 1024x1024
const HERO_1024 = new Set([
  'sofa_02',
  'modern_coffee_table_01',
  'coffee_table_round_01',
  'modern_wooden_cabinet',
  'modern_arm_chair_01',
  'mid_century_lounge_chair',
  'dining_chair_02',
  'round_wooden_table_01',
  'metal_stool_01',
  'electric_stove',
  'steel_frame_shelves_03',
  'wooden_display_shelves_01',
]);

function resizeImagesBatch(tasks) {
  if (tasks.length === 0) return;
  const manifestPath = path.join(TMP_DIR, 'resize_jobs.json');
  fs.writeFileSync(manifestPath, JSON.stringify(tasks));

  const psScript = `
Add-Type -AssemblyName System.Drawing
$jobs = Get-Content -Raw -Path '${manifestPath.replace(/'/g, "''")}' | ConvertFrom-Json
foreach ($j in $jobs) {
  $src = $j.src
  $dst = $j.dst
  $maxDim = [int]$j.maxDim
  $img = [System.Drawing.Image]::FromFile($src)
  if ($img.Width -le $maxDim -and $img.Height -le $maxDim) {
    $img.Dispose()
    Copy-Item -Force $src $dst
    continue
  }
  $scale = [Math]::Min($maxDim / $img.Width, $maxDim / $img.Height)
  $nw = [Math]::Max(1, [int][Math]::Round($img.Width * $scale))
  $nh = [Math]::Max(1, [int][Math]::Round($img.Height * $scale))
  $bmp = New-Object System.Drawing.Bitmap($nw, $nh)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($img, 0, 0, $nw, $nh)
  $g.Dispose()
  $img.Dispose()
  $fmt = if ($j.mime -eq 'image/png') { [System.Drawing.Imaging.ImageFormat]::Png } else { [System.Drawing.Imaging.ImageFormat]::Jpeg }
  $bmp.Save($dst, $fmt)
  $bmp.Dispose()
}
`;
  const psPath = path.join(TMP_DIR, 'resize.ps1');
  fs.writeFileSync(psPath, psScript);
  execFileSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', psPath], {
    stdio: 'inherit',
  });
}

async function main() {
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    });

  // 1. Optimize secondary architectural textures (keep marble_01, herringbone_parquet, terrazzo_tiles map/normal at 2K; resize arm/secondary to 1K)
  const texJobs = [];
  for (const dirName of fs.readdirSync(TEXTURES_DIR)) {
    const dirPath = path.join(TEXTURES_DIR, dirName);
    if (!fs.statSync(dirPath).isDirectory()) continue;
    const isHeroSurface = ['marble_01', 'herringbone_parquet', 'terrazzo_tiles'].includes(dirName);

    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.jpg')) continue;
      const full = path.join(dirPath, file);
      const maxDim =
        isHeroSurface && (file === 'map.jpg' || file === 'normalMap.jpg')
          ? 2048
          : 1024;
      if (maxDim < 2048) {
        const outTmp = path.join(TMP_DIR, `tex_${dirName}_${file}`);
        texJobs.push({ src: full, dst: outTmp, maxDim, mime: 'image/jpeg', finalDst: full });
      }
    }
  }
  console.log(`Resizing ${texJobs.length} architectural support maps to 1024px...`);
  resizeImagesBatch(texJobs);
  for (const j of texJobs) {
    if (fs.existsSync(j.dst)) fs.copyFileSync(j.dst, j.finalDst);
  }

  // 2. Resize embedded GLB textures cleanly one file at a time (low memory footprint)
  const glbFiles = fs.readdirSync(MODELS_DIR).filter((f) => f.endsWith('.glb'));
  for (const fname of glbFiles) {
    const id = fname.replace('.glb', '');
    const maxDim = TARGET_SIZE_256.has(id)
      ? 256
      : TARGET_SIZE_512.has(id)
        ? 512
        : HERO_1024.has(id)
          ? 1024
          : 512;

    const glbPath = path.join(MODELS_DIR, fname);
    const doc = await io.read(glbPath);
    const textures = doc.getRoot().listTextures();

    const jobs = [];
    textures.forEach((tex, idx) => {
      const size = tex.getSize();
      if (!size || (size[0] <= maxDim && size[1] <= maxDim)) return;
      const mime = tex.getMimeType() || 'image/jpeg';
      const ext = mime === 'image/png' ? 'png' : 'jpg';
      const src = path.join(TMP_DIR, `${id}_${idx}_src.${ext}`);
      const dst = path.join(TMP_DIR, `${id}_${idx}_dst.${ext}`);
      fs.writeFileSync(src, tex.getImage());
      jobs.push({ idx, src, dst, maxDim, mime });
    });

    if (jobs.length === 0) {
      console.log(`  [Skip] ${fname} already <= ${maxDim}px`);
      continue;
    }

    resizeImagesBatch(jobs);
    for (const j of jobs) {
      const buf = fs.readFileSync(j.dst);
      textures[j.idx].setImage(buf);
    }

    await doc.transform(dedup(), prune(), draco({ method: 'edgebreaker' }));
    await io.write(glbPath, doc);
    const kb = Math.round(fs.statSync(glbPath).size / 1024);
    console.log(`  [Optimized] ${fname} -> textures <= ${maxDim}px (${kb} KB)`);
  }

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log('\nVRAM texture optimization complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
