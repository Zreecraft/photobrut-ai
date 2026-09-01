import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const UPLOAD_DIRS = {
  frame: 'uploads/frames',
  photo: 'uploads/photos',
  preview: 'uploads/previews',
};

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const type = formData.get('type') || 'frame';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const dir = UPLOAD_DIRS[type];
    if (!dir) {
      return NextResponse.json({ error: 'Invalid upload type' }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), 'public', dir);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = file.name.split('.').pop() || 'png';
    const fileName = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}.${ext}`;
    const filePath = path.join(uploadDir, fileName);

    fs.writeFileSync(filePath, buffer);

    const relativeUrl = `/${dir}/${fileName}`;
    return NextResponse.json({ url: relativeUrl });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
