import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

const PREVIEWS_DIR = path.join(process.cwd(), 'public', 'uploads', 'previews');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function decodeBase64Image(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], buffer: Buffer.from(match[2], 'base64') };
}

async function downloadExternalImage(url, id) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length < 100) return null;

    let ext = 'jpg';
    if (contentType.includes('png')) ext = 'png';
    else if (contentType.includes('webp')) ext = 'webp';

    const fileName = `${id}.${ext}`;
    ensureDir(PREVIEWS_DIR);
    fs.writeFileSync(path.join(PREVIEWS_DIR, fileName), buffer);
    return `/uploads/previews/${fileName}`;
  } catch {
    return null;
  }
}

async function resolveAndSavePreview(url, id) {
  if (!url) return '';

  if (url.startsWith('data:image')) {
    const decoded = decodeBase64Image(url);
    if (decoded) {
      const ext = decoded.mimeType.includes('png') ? 'png' : 'jpg';
      const fileName = `${id}.${ext}`;
      ensureDir(PREVIEWS_DIR);
      fs.writeFileSync(path.join(PREVIEWS_DIR, fileName), decoded.buffer);
      return `/uploads/previews/${fileName}`;
    }
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    const localPath = await downloadExternalImage(url, id);
    if (localPath) return localPath;
  }

  return url;
}

export async function GET() {
  try {
    const themes = db.prepare('SELECT * FROM themes ORDER BY createdAt DESC').all();
    const mapped = themes.map((t) => {
      let url = t.url || '';

      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        const localFile = path.join(PREVIEWS_DIR, path.basename(url));
        if (fs.existsSync(localFile)) {
          const ext = path.extname(url).replace('.', '') || 'jpg';
          url = `/uploads/previews/${t.id}.${ext}`;
        }
      }

      return { ...t, url, isActive: !!t.isActive };
    });
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.id || `theme_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const url = await resolveAndSavePreview(body.url, id);

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO themes (id, name, category, prompt, url, toolName, cutCount, isActive, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT createdAt FROM themes WHERE id = ?), datetime('now')))
    `);

    stmt.run(
      id,
      body.name || 'Theme',
      body.category || 'KARTUN 3D',
      body.prompt || '',
      url,
      body.toolName || 'smart_edit_wan27',
      Number(body.cutCount) || 1,
      body.isActive ? 1 : 0,
      id
    );

    const theme = db.prepare('SELECT * FROM themes WHERE id = ?').get(id);
    return NextResponse.json({ ...theme, isActive: !!theme.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
