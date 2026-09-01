import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

// Allow larger body for history records that include base64 images
export const maxSize = 10; // 10MB

function decodeBase64Image(dataUrl) {
  const match = dataUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], buffer: Buffer.from(match[2], 'base64') };
}

export async function GET() {
  try {
    const records = db.prepare('SELECT * FROM history ORDER BY createdAt DESC').all();
    return NextResponse.json(records);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.id || `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    let imageUrl = body.imageUrl || '';

    if (imageUrl && imageUrl.startsWith('data:image')) {
      const decoded = decodeBase64Image(imageUrl);
      if (decoded) {
        const ext = decoded.mimeType.includes('png') ? 'png' : 'jpg';
        const fileName = `${id}.${ext}`;
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'photos');
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        fs.writeFileSync(path.join(uploadDir, fileName), decoded.buffer);
        imageUrl = `/uploads/photos/${fileName}`;
      }
    }

    const stmt = db.prepare(`
      INSERT OR REPLACE INTO history (id, visitorName, themeName, category, timestamp, imageUrl, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      body.visitorName || 'Pengunjung Anonim',
      body.themeName || 'Default',
      body.category || 'KARTUN 3D',
      body.timestamp || '',
      imageUrl,
      body.createdAt || new Date().toISOString()
    );

    const record = db.prepare('SELECT * FROM history WHERE id = ?').get(id);
    return NextResponse.json(record);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const records = db.prepare('SELECT imageUrl FROM history').all();
    for (const record of records) {
      if (record.imageUrl && record.imageUrl.startsWith('/uploads/photos/')) {
        const filePath = path.join(process.cwd(), 'public', record.imageUrl);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      }
    }
    db.prepare('DELETE FROM history').run();
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
