import { NextResponse } from 'next/server';

/**
 * Server-side image proxy to bypass CORS restrictions.
 * Fetches an external image URL and returns it as a base64 data URL.
 * This prevents tainted canvas errors when composing frames + AI photos.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl) {
    return NextResponse.json({ error: 'Missing "url" query parameter' }, { status: 400 });
  }

  // Only allow proxying from known safe origins to prevent abuse
  const allowedHosts = [
    'tensor.art',
    'openapi.tensor.art',
    'cdn.tensor.art',
    'r2.cloudflarestorage.com',
  ];

  try {
    const parsedUrl = new URL(imageUrl);
    const isAllowed = allowedHosts.some((host) => parsedUrl.hostname.includes(host));

    if (!isAllowed) {
      // Allow localhost and data URLs directly
      if (parsedUrl.hostname === 'localhost' || imageUrl.startsWith('data:')) {
        return NextResponse.json({ dataUrl: imageUrl });
      }
      return NextResponse.json({ error: `Host "${parsedUrl.hostname}" not allowed` }, { status: 403 });
    }

    const response = await fetch(imageUrl, {
      headers: { 'User-Agent': 'PhotoBrut-Proxy/1.0' },
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch image: ${response.status} ${response.statusText}` },
        { status: 502 },
      );
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = await response.arrayBuffer();
    const base64 = Buffer.from(buffer).toString('base64');
    const dataUrl = `data:${contentType};base64,${base64}`;

    return NextResponse.json({ dataUrl });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Proxy fetch failed' }, { status: 500 });
  }
}
