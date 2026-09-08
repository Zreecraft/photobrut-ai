import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const presets = db.prepare('SELECT * FROM ai_presets ORDER BY category ASC, createdAt DESC').all();
    return NextResponse.json(presets.map((p) => ({ ...p, isActive: !!p.isActive })));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (Array.isArray(body.presets)) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO ai_presets (id, category, label, prompt, isActive, createdAt)
        VALUES (?, ?, ?, ?, ?, COALESCE((SELECT createdAt FROM ai_presets WHERE id = ?), datetime('now')))
      `);

      const insertMany = db.transaction((items) => {
        for (const preset of items) {
          const id = preset.id || `preset_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
          stmt.run(id, preset.category || '', preset.label || '', preset.prompt || '', preset.isActive !== undefined ? (preset.isActive ? 1 : 0) : 1, id);
        }
      });

      insertMany(body.presets.map((p) => ({ ...p, category: body.category })));

      const saved = db.prepare('SELECT * FROM ai_presets WHERE category = ? ORDER BY createdAt DESC').all(body.category);
      return NextResponse.json(saved.map((p) => ({ ...p, isActive: !!p.isActive })));
    }

    const id = body.id || `preset_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    db.prepare(`
      INSERT OR REPLACE INTO ai_presets (id, category, label, prompt, isActive, createdAt)
      VALUES (?, ?, ?, ?, ?, COALESCE((SELECT createdAt FROM ai_presets WHERE id = ?), datetime('now')))
    `    ).run(id, body.category || '', body.label || '', body.prompt || '', body.isActive !== undefined ? (body.isActive ? 1 : 0) : 1, id);

    const preset = db.prepare('SELECT * FROM ai_presets WHERE id = ?').get(id);
    return NextResponse.json({ ...preset, isActive: !!preset.isActive });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    if (category) {
      db.prepare('DELETE FROM ai_presets WHERE category = ?').run(category);
    } else {
      db.prepare('DELETE FROM ai_presets').run();
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
