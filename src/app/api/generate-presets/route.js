import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request) {
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY belum diset di .env.local.' }, { status: 500 });
    }

    const body = await request.json();
    const { category, description } = body;

    if (!category) {
      return NextResponse.json({ error: 'Kategori harus diisi.' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

    const prompt = `Kamu adalah AI prompt engineer untuk photo booth AI bernama PhotoBrut AI.

Buatkan tepat 6 prompt template visual yang berbeda untuk kategori "${category}"${description ? ` dengan tema/deskripsi: "${description}"` : ''}.

Setiap prompt harus:
- Deskriptif dan spesifik untuk image generation (img2img editing)
- Berbeda satu sama lain (berbagai variasi gaya)
- Cocok untuk mengubah foto wajah orang menjadi style visual tertentu
- Dalam bahasa Inggris
- Panjang 15-25 kata per prompt

Format label: emoji + nama singkat gaya (contoh: " Cyberpunk Neon Portrait")
Format prompt: deskripsi visual lengkap dalam bahasa Inggris

Return HANYA dalam format JSON array, tanpa markdown, tanpa penjelasan tambahan:
[
  {"label": "emoji Nama Gaya 1", "prompt": "prompt deskripsi 1"},
  {"label": "emoji Nama Gaya 2", "prompt": "prompt deskripsi 2"},
  {"label": "emoji Nama Gaya 3", "prompt": "prompt deskripsi 3"},
  {"label": "emoji Nama Gaya 4", "prompt": "prompt deskripsi 4"},
  {"label": "emoji Nama Gaya 5", "prompt": "prompt deskripsi 5"},
  {"label": "emoji Nama Gaya 6", "prompt": "prompt deskripsi 6"}
]`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Gagal parse response Gemini.', raw: text }, { status: 500 });
    }

    const presets = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(presets) || presets.length === 0) {
      return NextResponse.json({ error: 'Gemini tidak menghasilkan preset.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, presets, category });
  } catch (err) {
    console.error('[Gemini] Error:', err);
    return NextResponse.json({ error: err.message || 'Gagal generate presets.' }, { status: 500 });
  }
}
