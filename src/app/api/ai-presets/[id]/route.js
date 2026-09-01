import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    db.prepare(`
      UPDATE ai_presets SET category = ?, label = ?, prompt = ?, isActive = ?
      WHERE id = ?
    `).run(body.category || '', body.label || '', body.prompt || '', body.isActive ? 1 : 0, id);

    const preset = db.prepare('SELECT * FROM ai_presets WHERE id = ?').get(id);
    if (!preset) return NextResponse.json({ error: 'Preset tidak ditemukan.' }, { status: 404 });

    return NextResponse.json({ ...preset, isActive: !!preset.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    db.prepare('DELETE FROM ai_presets WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
