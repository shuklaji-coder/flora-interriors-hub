import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, dedup, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');
const CACHE = path.join(__dirname, '.cache');

const MODELS = [
  // Reception & Lounge Seating
  'modern_arm_chair_01',
  'mid_century_lounge_chair',
  'Ottoman_01',
  // Living Room Hero Sofa & Pillows
  'sofa_02',
  'throw_pillows_01',
  // Tables, Dining, Bar & Credenza
  'modern_coffee_table_01',
  'coffee_table_round_01',
  'side_table_01',
  'modern_wooden_cabinet',
  'dining_chair_02',
  'round_wooden_table_01',
  'metal_stool_01',
  // Modular Kitchen Appliances, Cookware & Culinary Essentials
  'electric_stove',
  'brass_pot_01',
  'brass_pot_02',
  'brass_pan_01',
  'pot_enamel_01',
  'wooden_cutting_board',
  'wooden_spoon',
  'wooden_bowl_02',
  'tea_set_01',
  'jug_01',
  'wine_bottles_01',
  'food_apple_01',
  'food_avocado_01',
  'lemon',
  'croissant',
  'wicker_basket_01',
  // Shelving & Display
  'wooden_display_shelves_01',
  'steel_frame_shelves_03',
  // Indoor Plants & Planters
  'pachira_aquatica_01',
  'calathea_orbifolia_01',
  'fern_02',
  'anthurium_botany_01',
  'potted_plant_01',
  'potted_plant_02',
  'potted_plant_04',
  'planter_pot_clay',
  // Sculptural Vases & Décor
  'ceramic_vase_01',
  'ceramic_vase_02',
  'ceramic_vase_03',
  'ceramic_vase_04',
  'brass_vase_01',
  'brass_vase_02',
  'wooden_bowl_01',
  'hanging_picture_frame_01',
  'hanging_picture_frame_02',
  'hanging_picture_frame_03',
  'fancy_picture_frame_01',
  'fancy_picture_frame_02',
  'ornate_mirror_01',
  'standing_picture_frame_01',
  // Lighting Fixtures
  'modern_ceiling_lamp_01',
  'Chandelier_01',
  'Chandelier_02',
  'Chandelier_03',
  'industrial_wall_sconce',
  'desk_lamp_arm_01',
];

const TEXTURES = [
  'marble_01',
  'herringbone_parquet',
  'white_plaster_02',
  'walnut_veneer_02',
  'wool_boucle',
  'terrazzo_tiles',
  'poly_wool_herringbone',
];

const HDRIS = [
  'photo_studio_loft_hall',
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function downloadFile(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return;
  ensureDir(path.dirname(dest));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  ensureDir(dest);
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

const HERO_2K_MODELS = new Set(['sofa_02', 'modern_coffee_table_01']);

async function main() {
  ensureDir(path.join(PUBLIC, 'assets', 'models'));
  ensureDir(path.join(PUBLIC, 'assets', 'textures'));
  ensureDir(path.join(PUBLIC, 'assets', 'hdri'));

  // 1. Copy local Three.js Draco & Basis decoders to public/
  const threeLibs = path.join(ROOT, 'node_modules', 'three', 'examples', 'jsm', 'libs');
  copyDir(path.join(threeLibs, 'draco'), path.join(PUBLIC, 'draco'));
  copyDir(path.join(threeLibs, 'basis'), path.join(PUBLIC, 'basis'));
  console.log('Copied local Draco & Basis decoders to public/draco and public/basis');

  // Initialize glTF-Transform NodeIO with Draco encoder/decoder
  const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({
      'draco3d.decoder': await draco3d.createDecoderModule(),
      'draco3d.encoder': await draco3d.createEncoderModule(),
    });

  const manifest = { models: {}, textures: {}, hdris: {} };

  // 2. Download & Draco-pack CC0 Models (2k gltf -> .glb)
  for (const id of MODELS) {
    console.log(`\n[Model] Fetching ${id}...`);
    const [info, files] = await Promise.all([
      fetchJson(`https://api.polyhaven.com/info/${id}`),
      fetchJson(`https://api.polyhaven.com/files/${id}`),
    ]);

    const preferredRes = HERO_2K_MODELS.has(id) ? '2k' : '1k';
    const gltfRes = files.gltf?.[preferredRes]?.gltf
      ? preferredRes
      : files.gltf?.['1k']?.gltf
        ? '1k'
        : files.gltf?.['2k']?.gltf
          ? '2k'
          : null;
    if (!gltfRes) {
      throw new Error(`No 2k or 1k gltf found for ${id}`);
    }

    const rootEntry = files.gltf[gltfRes].gltf;
    const outGlbPath = path.join(PUBLIC, 'assets', 'models', `${id}.glb`);
    if (fs.existsSync(outGlbPath) && fs.statSync(outGlbPath).size > 0 && !process.argv.includes('--force')) {
      const sizeKB = Math.round(fs.statSync(outGlbPath).size / 1024);
      const authors = Object.keys(info.authors || {});
      manifest.models[id] = {
        id,
        name: info.name,
        url: `/assets/models/${id}.glb`,
        source: `https://polyhaven.com/a/${id}`,
        license: 'CC0 1.0 Universal',
        authors,
        resolution: gltfRes,
        sizeKB,
      };
      console.log(`  -> Already packed ${id}.glb (${sizeKB} KB), skipping`);
      continue;
    }

    const modelCacheDir = path.join(CACHE, 'models', id, gltfRes);
    const gltfFilename = `${id}_${gltfRes}.gltf`;
    const localGltfPath = path.join(modelCacheDir, gltfFilename);

    await downloadFile(rootEntry.url, localGltfPath);

    if (rootEntry.include) {
      for (const [relPath, meta] of Object.entries(rootEntry.include)) {
        const dest = path.join(modelCacheDir, relPath);
        await downloadFile(meta.url, dest);
      }
    }

    const doc = await io.read(localGltfPath);

    // Poly Haven botany packs contain multiple variants side-by-side; keep only centered specimen _b
    if (id === 'pachira_aquatica_01') {
      for (const node of doc.getRoot().listNodes()) {
        const n = node.getName();
        if (!n.endsWith('_b')) node.dispose();
      }
    } else if (id === 'calathea_orbifolia_01') {
      for (const node of doc.getRoot().listNodes()) {
        const n = node.getName();
        if (n !== 'calathea_orbifolia_01_b') node.dispose();
      }
    } else if (id === 'fern_02') {
      for (const node of doc.getRoot().listNodes()) {
        const n = node.getName();
        if (n !== 'fern_02_b') node.dispose();
      }
    } else if (id === 'anthurium_botany_01') {
      for (const node of doc.getRoot().listNodes()) {
        const n = node.getName();
        if (n !== 'anthurium_botany_01_b') node.dispose();
      }
    }

    await doc.transform(
      dedup(),
      prune(),
      draco({ method: 'edgebreaker' })
    );
    await io.write(outGlbPath, doc);

    const sizeKB = Math.round(fs.statSync(outGlbPath).size / 1024);
    const authors = Object.keys(info.authors || {});
    manifest.models[id] = {
      id,
      name: info.name,
      url: `/assets/models/${id}.glb`,
      source: `https://polyhaven.com/a/${id}`,
      license: 'CC0 1.0 Universal',
      authors,
      resolution: gltfRes,
      sizeKB,
    };
    console.log(`  -> Packed ${id}.glb (${sizeKB} KB) by ${authors.join(', ')}`);
  }

  // 3. Download 2K PBR Texture Sets
  for (const id of TEXTURES) {
    console.log(`\n[Texture] Fetching ${id} (2k)...`);
    const [info, files] = await Promise.all([
      fetchJson(`https://api.polyhaven.com/info/${id}`),
      fetchJson(`https://api.polyhaven.com/files/${id}`),
    ]);

    const texDir = path.join(PUBLIC, 'assets', 'textures', id);
    ensureDir(texDir);

    const pickMap = (channel) => {
      const ch = files[channel]?.['2k'];
      if (!ch) return null;
      return ch.jpg || ch.png || null;
    };

    const maps = {};
    for (const [key, channel] of [
      ['map', 'Diffuse'],
      ['normalMap', 'nor_gl'],
      ['armMap', 'arm'],
      ['roughnessMap', 'Rough'],
    ]) {
      const entry = pickMap(channel);
      if (entry) {
        const ext = entry.url.split('.').pop().split('?')[0] || 'jpg';
        const fname = `${key}.${ext}`;
        await downloadFile(entry.url, path.join(texDir, fname));
        maps[key] = `/assets/textures/${id}/${fname}`;
      }
    }

    manifest.textures[id] = {
      id,
      name: info.name,
      maps,
      source: `https://polyhaven.com/a/${id}`,
      license: 'CC0 1.0 Universal',
      authors: Object.keys(info.authors || {}),
      resolution: '2k',
    };
    console.log(`  -> Saved maps: ${Object.keys(maps).join(', ')}`);
  }

  // 4. Download 2K HDRI
  for (const id of HDRIS) {
    console.log(`\n[HDRI] Fetching ${id} (2k)...`);
    const [info, files] = await Promise.all([
      fetchJson(`https://api.polyhaven.com/info/${id}`),
      fetchJson(`https://api.polyhaven.com/files/${id}`),
    ]);
    const entry = files.hdri?.['2k']?.hdr || files.hdri?.['1k']?.hdr;
    if (!entry) throw new Error(`No HDR found for ${id}`);
    const outHdr = path.join(PUBLIC, 'assets', 'hdri', `${id}_2k.hdr`);
    await downloadFile(entry.url, outHdr);
    manifest.hdris[id] = {
      id,
      name: info.name,
      url: `/assets/hdri/${id}_2k.hdr`,
      source: `https://polyhaven.com/a/${id}`,
      license: 'CC0 1.0 Universal',
      authors: Object.keys(info.authors || {}),
      resolution: '2k',
    };
    console.log(`  -> Saved ${id}_2k.hdr`);
  }

  // Write JSON manifest for reference
  fs.writeFileSync(
    path.join(ROOT, 'src', 'config', 'assetsManifest.json'),
    JSON.stringify(manifest, null, 2)
  );
  console.log('\nAll CC0 assets downloaded and compressed successfully!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
