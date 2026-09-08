import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'photobrut.db');

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS frames (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT 'Frame',
    url TEXT DEFAULT '',
    category TEXT DEFAULT 'KARTUN 3D',
    cutCount INTEGER DEFAULT 1,
    layoutStyle TEXT DEFAULT 'single',
    margin INTEGER DEFAULT 0,
    marginSide INTEGER DEFAULT 0,
    gap INTEGER DEFAULT 16,
    gapX INTEGER DEFAULT 16,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS history (
    id TEXT PRIMARY KEY,
    visitorName TEXT DEFAULT 'Pengunjung Anonim',
    themeName TEXT DEFAULT 'Default',
    category TEXT DEFAULT 'KARTUN 3D',
    timestamp TEXT DEFAULT '',
    imageUrl TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS themes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL DEFAULT 'Theme',
    category TEXT DEFAULT 'KARTUN 3D',
    prompt TEXT DEFAULT '',
    url TEXT DEFAULT '',
    toolName TEXT DEFAULT 'smart_edit_wan27',
    cutCount INTEGER DEFAULT 1,
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    imageUrl TEXT DEFAULT '',
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  INSERT OR IGNORE INTO categories (id, name, imageUrl, isActive) VALUES
    ('cat_1', 'KARTUN 3D', '', 1),
    ('cat_2', 'PROFESI', '', 1);

  CREATE TABLE IF NOT EXISTS ai_presets (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL DEFAULT '',
    label TEXT NOT NULL DEFAULT '',
    prompt TEXT NOT NULL DEFAULT '',
    isActive INTEGER DEFAULT 1,
    createdAt TEXT DEFAULT (datetime('now'))
  );
`);

// Migration: add toolName column to themes if missing
const themeColumns = db.prepare("PRAGMA table_info(themes)").all();
if (!themeColumns.some((col) => col.name === 'toolName')) {
  db.exec("ALTER TABLE themes ADD COLUMN toolName TEXT DEFAULT 'smart_edit_wan27'");
}

// Migration: add resolution column to frames if missing
const frameColumns = db.prepare("PRAGMA table_info(frames)").all();
if (!frameColumns.some((col) => col.name === 'resolution')) {
  db.exec("ALTER TABLE frames ADD COLUMN resolution TEXT DEFAULT '1080x1920'");
}

// Migration: add allowMorph column to themes if missing
const themeMorphColumns = db.prepare("PRAGMA table_info(themes)").all();
if (!themeMorphColumns.some((col) => col.name === 'allowMorph')) {
  db.exec("ALTER TABLE themes ADD COLUMN allowMorph INTEGER DEFAULT 0");
}

// Migration: add orientation column to frames if missing
const frameOrientationColumns = db.prepare("PRAGMA table_info(frames)").all();
if (!frameOrientationColumns.some((col) => col.name === 'orientation')) {
  db.exec("ALTER TABLE frames ADD COLUMN orientation TEXT DEFAULT 'portrait'");
}

// Seed existing presets for KARTUN 3D and PROFESI if ai_presets is empty
const presetCount = db.prepare('SELECT COUNT(*) as count FROM ai_presets').get();
if (presetCount.count === 0) {
  const insertPreset = db.prepare(
    'INSERT OR IGNORE INTO ai_presets (id, category, label, prompt, isActive) VALUES (?, ?, ?, ?, 1)'
  );

  // KARTUN 3D presets
  insertPreset.run('preset_seed_k3d_1', 'KARTUN 3D', '🎬 3D Pixar Masterpiece', '3D Pixar Animation style, ultra-detailed 3D character portrait, soft cinematic studio lighting, smooth clay toon skin, vibrant eye catchlights, Octane Render 8K, Disney Pixar movie poster quality');
  insertPreset.run('preset_seed_k3d_2', 'KARTUN 3D', '🎨 Studio Ghibli Anime', 'Studio Ghibli anime aesthetic, masterpiece digital painting, clean hand-drawn ink line art, lush vibrant colors, dreamy ambient lighting, Hayao Miyazaki anime style, 8k resolution');
  insertPreset.run('preset_seed_k3d_3', 'KARTUN 3D', '🦸 Marvel Comic Style', 'Marvel Comics illustration style, bold dynamic ink outlines, cel shading with vivid color palette, dramatic superhero lighting, high-detail comic book panel art, halftone dot textures, cinematic comic cover quality');
  insertPreset.run('preset_seed_k3d_4', 'KARTUN 3D', '🌸 Kyoto Animation (KyoAni)', 'Kyoto Animation style, soft pastel color palette, delicate gradient shading, expressive large eyes with detailed highlights, clean line art, warm ambient lighting, high-quality Japanese anime aesthetic, 8K detail');
  insertPreset.run('preset_seed_k3d_5', 'KARTUN 3D', '📼 90s Vintage Anime', '1990s retro anime aesthetic, VHS grain texture overlay, muted warm color palette, soft cel shading, classic hand-drawn look, nostalgic anime screencap style, CRT scanline undertones, retro Japanese animation quality');
  insertPreset.run('preset_seed_k3d_6', 'KARTUN 3D', '🕷️ Spider-Verse Style', 'Spider-Verse animation style, mixed media collage aesthetic, Ben-Day halftone dots, chromatic aberration, glitch art elements, bold graphic novel linework, vibrant neon color splashes, offset misaligned layers, cutting-edge stylized 3D render');

  // PROFESI presets
  insertPreset.run('preset_seed_pro_1', 'PROFESI', '👮 Polisi / Police Officer', 'Wearing professional police uniform with detailed metallic badge, formal law enforcement attire, crisp navy blue uniform with insignia, police cap, authoritative yet friendly portrait, studio lighting, photorealistic 8K');
  insertPreset.run('preset_seed_pro_2', 'PROFESI', '🩺 Dokter / Doctor', 'Wearing professional white doctor lab coat with stethoscope, medical professional attire, clean clinical look, hospital background bokeh, warm trustworthy portrait lighting, photorealistic 8K medical portrait');
  insertPreset.run('preset_seed_pro_3', 'PROFESI', '🧑‍🚒 Pemadam Kebakaran / Firefighter', 'Wearing professional firefighter turnout gear, reflective safety stripes, fire helmet, protective breathing apparatus visible, bold heroic stance, dramatic warm lighting, photorealistic 8K portrait');
  insertPreset.run('preset_seed_pro_4', 'PROFESI', '🧑‍✈️ Pilot Penerbangan', 'Wearing professional airline pilot uniform, navy blazer with gold epaulets, pilot cap with wings insignia, aviator sunglasses, confident aviation professional portrait, airport bokeh background, photorealistic 8K');
  insertPreset.run('preset_seed_pro_5', 'PROFESI', '🧑‍🚀 Astronot / Astronaut', 'Wearing detailed NASA-style space suit, reflective visor helmet, mission patches and American flag badge, cosmic starfield background, dramatic rim lighting from Earth glow, photorealistic 8K space portrait');
  insertPreset.run('preset_seed_pro_6', 'PROFESI', '👨‍🍳 Chef / Master Cook', 'Wearing professional white chef uniform with tall toque blanche hat, double-breasted chef jacket, kitchen background with warm ambient light, confident culinary master portrait, photorealistic 8K');
}

export default db;
