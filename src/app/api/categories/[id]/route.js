import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    let imageUrl = body.imageUrl ?? existing.imageUrl;
    if (imageUrl && imageUrl.startsWith('data:image')) {
      const match = imageUrl.match(/^data:(image\/[\w+.-]+);base64,(.+)$/);
      if (match) {
        const ext = match[1].includes('png') ? 'png' : 'jpg';
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'categories');
        if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
        const fileName = `${id}.${ext}`;
        fs.writeFileSync(path.join(uploadDir, fileName), Buffer.from(match[2], 'base64'));
        imageUrl = `/uploads/categories/${fileName}`;
      }
    }

    db.prepare('UPDATE categories SET name=?, imageUrl=?, isActive=? WHERE id=?')
      .run(body.name ?? existing.name, imageUrl, body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.isActive, id);

    const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    return NextResponse.json({ ...updated, isActive: !!updated.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    if (existing?.imageUrl?.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', existing.imageUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    // Cascading delete: hapus semua data terkait kategori ini
    const catName = existing?.name;
    if (catName) {
      db.prepare('DELETE FROM themes WHERE category = ?').run(catName);
      db.prepare('DELETE FROM ai_presets WHERE category = ?').run(catName);
      db.prepare('DELETE FROM frames WHERE category = ?').run(catName);
    }

    db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
