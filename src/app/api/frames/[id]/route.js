import { NextResponse } from 'next/server';
import db from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existing = db.prepare('SELECT * FROM frames WHERE id = ?').get(id);
    if (!existing) {
      return NextResponse.json({ error: 'Frame not found' }, { status: 404 });
    }

    const stmt = db.prepare(`
      UPDATE frames SET name=?, url=?, category=?, cutCount=?, layoutStyle=?, resolution=?, orientation=?, margin=?, marginSide=?, gap=?, gapX=?, isActive=?
      WHERE id=?
    `);

    stmt.run(
      body.name ?? existing.name,
      body.url ?? existing.url,
      body.category ?? existing.category,
      Number(body.cutCount ?? existing.cutCount),
      body.layoutStyle ?? existing.layoutStyle,
      body.resolution ?? existing.resolution,
      body.orientation ?? existing.orientation,
      Number(body.margin ?? existing.margin),
      Number(body.marginSide ?? existing.marginSide),
      Number(body.gap ?? existing.gap),
      Number(body.gapX ?? existing.gapX),
      body.isActive !== undefined ? (body.isActive ? 1 : 0) : existing.isActive,
      id
    );

    const updated = db.prepare('SELECT * FROM frames WHERE id = ?').get(id);
    return NextResponse.json({ ...updated, isActive: !!updated.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const existing = db.prepare('SELECT * FROM frames WHERE id = ?').get(id);

    if (existing && existing.url && existing.url.startsWith('/uploads/')) {
      const filePath = path.join(process.cwd(), 'public', existing.url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare('DELETE FROM frames WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
