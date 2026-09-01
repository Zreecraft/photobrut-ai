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
    const categories = db.prepare('SELECT * FROM categories ORDER BY createdAt ASC').all();
    return NextResponse.json(categories.map((c) => ({ ...c, isActive: !!c.isActive })));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const id = body.id || `cat_${Date.now()}`;

    let imageUrl = body.imageUrl || '';
    if (imageUrl && imageUrl.startsWith('data:image')) {
      const decoded = decodeBase64Image(imageUrl);
      if (decoded) {
        const ext = decoded.mimeType.includes('png') ? 'png' : 'jpg';
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'categories');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const fileName = `${id}.${ext}`;
        fs.writeFileSync(path.join(uploadDir, fileName), decoded.buffer);
        imageUrl = `/uploads/categories/${fileName}`;
      }
    }

    db.prepare(`INSERT OR REPLACE INTO categories (id, name, imageUrl, isActive, createdAt) VALUES (?, ?, ?, ?, COALESCE((SELECT createdAt FROM categories WHERE id = ?), datetime('now')))`)
      .run(id, body.name || 'New Category', imageUrl, body.isActive ? 1 : 0, id);

    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    return NextResponse.json({ ...category, isActive: !!category.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
