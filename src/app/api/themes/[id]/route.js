import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = db.prepare('SELECT * FROM themes WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json({ error: 'Theme not found' }, { status: 404 });
    }

    const stmt = db.prepare(`
      UPDATE themes SET name=?, category=?, prompt=?, url=?, toolName=?, cutCount=?, isActive=?
      WHERE id=?
    `);

    stmt.run(
      body.name ?? existing.name,
      body.category ?? existing.category,
      body.prompt ?? existing.prompt,
      body.url ?? existing.url,
      body.toolName ?? existing.toolName,
      Number(body.cutCount ?? existing.cutCount),
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.isActive,
      id
    );

    const updated = db.prepare('SELECT * FROM themes WHERE id = ?').get(id);
    return NextResponse.json({ ...updated, isActive: !!updated.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const existing = db.prepare('SELECT * FROM themes WHERE id = ?').get(id);

    if (existing && existing.url && existing.url.startsWith('/uploads/previews/')) {
      const filePath = path.join(process.cwd(), 'public', existing.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare('DELETE FROM themes WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
