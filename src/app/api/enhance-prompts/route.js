import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export async function POST(request) {
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json({ error: 'GEMINI_API_KEY belum diset di .env.local.' }, { status: 500 });
    }

    const body = await request.json();
    const { prompts } = body;

    if (!Array.isArray(prompts) || prompts.length === 0) {
      return NextResponse.json({ error: 'Tidak ada prompt untuk di-enhance.' }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

    const promptsJson = JSON.stringify(
      prompts.map((p) => ({ id: p.id, name: p.name, category: p.category, type: p.type || 'theme', prompt: p.prompt })),
      null,
      0,
    );

    const geminiPrompt = `Kamu adalah expert AI image prompt engineer untuk photo booth bernama PhotoBrut AI.

Tugas: Enhance prompt-prompt berikut supaya lebih spesifik dan detail untuk image-to-image editing menggunakan Tensor.art (Wan 2.7 model).

Aturan untuk setiap prompt:
1. PERTAHANKAN gaya/style utama dari prompt asli
2. TAMBAHKAN detail: lighting direction, composition, mood, color palette, texture, depth of field
3. TAMBAHKAN quality keywords: "masterpiece, highly detailed, sharp focus"
4. DIMULAI dengan: "preserve original face, realistic facial features, face consistency, same person likeness, ..."
5. Panjang prompt: 30-45 kata (lebih detail dari sebelumnya)
6. Bahasa: Inggris
7. JANGAN ubah ID atau nama — hanya ubah prompt-nya
8. Jika prompt asli sudah sangat detail (lebih dari 35 kata), pertahankan apa adanya dan hanya tambah sedikit enhancement
9. Item dengan type "preset" adalah prompt pendek untuk Workshop — enhance juga supaya sama detailnya dengan theme

Input prompts (JSON):
${promptsJson}

Return HANYA dalam format JSON array, tanpa markdown, tanpa penjelasan tambahan. Isi tepat ${prompts.length} item dengan struktur:
[{"id": "...", "enhancedPrompt": "..."}]

PENTING: Setiap item harus punya "id" yang SAMA persis dengan input dan "enhancedPrompt" berisi prompt yang sudah di-enhance.`;

    const result = await model.generateContent(geminiPrompt);
    const response = await result.response;
    const text = response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error('[Gemini] Failed to parse response:', text.slice(0, 500));
      return NextResponse.json({ error: 'Gagal parse response Gemini.', raw: text.slice(0, 500) }, { status: 500 });
    }

    const enhanced = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(enhanced) || enhanced.length === 0) {
      return NextResponse.json({ error: 'Gemini tidak menghasilkan enhanced prompts.' }, { status: 500 });
    }

    const resultWithOriginals = enhanced.map((item) => {
      const original = prompts.find((p) => p.id === item.id);
      return {
        id: item.id,
        name: original?.name || '',
        category: original?.category || '',
        type: original?.type || 'theme',
        originalPrompt: original?.prompt || '',
        enhancedPrompt: item.enhancedPrompt || original?.prompt || '',
      };
    });

    return NextResponse.json({ success: true, enhanced: resultWithOriginals });
  } catch (err) {
    console.error('[Gemini Enhance] Error:', err);
    return NextResponse.json({ error: err.message || 'Gagal enhance prompts.' }, { status: 500 });
  }
}
