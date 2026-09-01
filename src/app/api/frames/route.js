import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

function decodeBase64Image(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], buffer: Buffer.from(match[2], 'base64') };
}

export async function GET() {
  try {
    const frames = db.prepare('SELECT * FROM frames ORDER BY createdAt DESC').all();
    const mapped = frames.map((f) => ({
      ...f,
      cutCount: f.cutCount,
      isActive: !!f.isActive,
    }));
    return NextResponse.json(mapped);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.id || `frame_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    let url = body.url || '';

    if (url && url.startsWith('data:image')) {
      const decoded = decodeBase64Image(url);
      if (decoded) {
        const ext = decoded.mimeType.includes('png') ? 'png' : 'jpg';
        const fileName = `${id}.${ext}`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'frames');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        fs.writeFileSync(path.join(uploadDir, fileName), decoded.buffer);
        url = `/uploads/frames/${fileName}`;
      }
    }

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO frames (id, name, url, category, cutCount, layoutStyle, margin, marginSide, gap, gapX, isActive, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, COALESCE((SELECT createdAt FROM frames WHERE id = ?), datetime('now')))
    `);

    stmt.run(
      id,
      body.name || 'Frame',
      url,
      body.category || 'KARTUN 3D',
      Number(body.cutCount) || 1,
      body.layoutStyle || 'single',
      Number(body.margin) || 0,
      Number(body.marginSide) || 0,
      Number(body.gap) || 16,
      Number(body.gapX) || 16,
      body.isActive ? 1 : 0,
      id
    );

    const frame = db.prepare('SELECT * FROM frames WHERE id = ?').get(id);
    return NextResponse.json({ ...frame, isActive: !!frame.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
