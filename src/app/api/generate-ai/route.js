import { NextResponse } from 'next/server';
import { closestAspectRatio, mapToTensorArtResolution } from '@/utils/resolutionMapper';

// =========================================================================
// CONFIG — Tensor.art OpenAPI
// =========================================================================

const TENSOR_API_KEY = process.env.TENSOR_API_KEY;
const TENSOR_API_BASE = 'https://openapi.tensor.art/openworks/v1';

// Default tool: smart_edit_wan27 (Wan 2.7 image editing, cost: 11.00 credits)
// Alternatives: smart_edit_nano_banana2 (54.20), smart_edit_wan27_pro (28.00)
// Override via env: TENSOR_TOOL_NAME=tool_name_here
const TENSOR_TOOL_NAME = process.env.TENSOR_TOOL_NAME || 'smart_edit_wan27';

const NEGATIVE_PROMPT =
  'nsfw, lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username, blurry';

const POLL_INTERVAL_MS = 2500;
const POLL_MAX_ATTEMPTS = 120; // ~5 minutes max

// =========================================================================
// HELPERS
// =========================================================================

function parseBase64Image(imageBase64) {
  const mimeMatch = imageBase64.match(/^data:(image\/[\w+.-]+);base64,/);
  const mimeType = mimeMatch?.[1] || 'image/jpeg';
  const cleanBase64 = imageBase64.replace(/^data:image\/[\w+.-]+;base64,/, '');
  return { mimeType, cleanBase64 };
}

function validateRealPhoto(imageBase64) {
  if (!imageBase64 || typeof imageBase64 !== 'string') return 'Foto tidak ditemukan.';
  if (imageBase64.startsWith('data:image/svg')) return 'Foto adalah placeholder SVG.';
  const { mimeType, cleanBase64 } = parseBase64Image(imageBase64);
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType))
    return `Format "${mimeType}" tidak didukung.`;
  if (cleanBase64.length < 1000) return 'Data foto terlalu kecil.';
  return null;
}

// =========================================================================
// TENSOR.ART API — low-level POST helper
// =========================================================================

async function tensorApiPost(path, data) {
  const url = `${TENSOR_API_BASE}/${path}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Echo-Access-Key': TENSOR_API_KEY,
    },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(60000),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Tensor.art HTTP ${res.status}: ${text.slice(0, 500)}`);
  }

  const json = await res.json();

  if (json.code !== '0') {
    throw new Error(`Tensor.art API error (code=${json.code}): ${json.message || JSON.stringify(json).slice(0, 500)}`);
  }

  return json;
}

// =========================================================================
// UPLOAD — send webcam capture to Tensor.art Cloudflare R2
// =========================================================================

async function uploadImageToTensor(cleanBase64, mimeType) {
  const ext = mimeType.split('/')[1] || 'jpg';
  const filename = `webcam_${Date.now()}.${ext}`;

  // 1. Request a signed upload URL from Tensor.art
  const uploadResp = await tensorApiPost('file/upload', { filename });
  const { uploadUrl, displayUrl, accessUrl } = uploadResp.data;

  if (!uploadUrl) throw new Error('Gagal mendapatkan upload URL dari Tensor.art.');

  // 2. Convert base64 → Buffer → PUT to R2
  const binary = Buffer.from(cleanBase64, 'base64');
  const putRes = await fetch(uploadUrl, {
    method: 'PUT',
    headers: { 'Content-Type': mimeType },
    body: binary,
    signal: AbortSignal.timeout(60000),
  });

  if (!putRes.ok) {
    throw new Error(`Gagal upload ke Tensor.art R2: ${putRes.statusText}`);
  }

  // displayUrl is stable (non-expiring); prefer it over accessUrl
  return displayUrl || accessUrl;
}

// =========================================================================
// PROMPT BUILDER — enrich prompt for face-preserved style transfer
// =========================================================================

function buildEnhancedPrompt(userPrompt, category, filterMode, faceMode) {
  let prompt = userPrompt || '';

  // Append style keywords based on category
  const cat = (category || '').toLowerCase();
  if (cat.includes('pixar') || cat.includes('3d')) {
    prompt += ', 3D Pixar animation style, cinematic studio lighting, smooth clay toon skin, vibrant colors';
  } else if (cat.includes('anime') || cat.includes('ghibli')) {
    prompt += ', studio ghibli anime aesthetic, hand-drawn ink line art, vibrant saturated colors';
  } else if (cat.includes('cyberpunk')) {
    prompt += ', cyberpunk aesthetic, glowing neon lights, futuristic cityscape';
  } else if (cat.includes('comic') || cat.includes('komik')) {
    prompt += ', 2D comic book illustration, bold ink outlines, cel shading, halftone textures';
  } else if (cat.includes('heroic') || cat.includes('cinematic')) {
    prompt += ', cinematic portrait, dramatic lighting, epic composition';
  } else if (cat.includes('neo-brutalist')) {
    prompt += ', neo-brutalist graphic design, bold geometric shapes, high contrast';
  } else {
    prompt += ', 3D Pixar animation style, cinematic studio lighting, vibrant colors';
  }

  // Face mode keywords
  if (faceMode === '3d') {
    prompt += ', full 3D character transformation, 3D modeled face, clay render style, complete 3D character, smooth 3D surface';
  } else {
    prompt += ', preserve original face, realistic facial features, face consistency, same person likeness';
  }

  // Quality boosters
  prompt += ', masterpiece, highly detailed, high quality, sharp focus';

  // Filter mode overrides
  if (filterMode === 'HITAM PUTIH' || filterMode === 'monochrome') {
    prompt += ', monochrome, grayscale, black and white, high contrast';
  } else if (filterMode === 'sepia') {
    prompt += ', sepia tone, warm vintage color grading, aged photograph aesthetic, classic film look';
  } else if (filterMode === 'vintage') {
    prompt += ', soft retro filter, high contrast glow, faded film look, analog photography aesthetic';
  }

  return prompt.trim();
}

// =========================================================================
// CREATE TASK — submit img2img generation job
// =========================================================================

async function createGenerationTask(imageDisplayUrl, mimeType, prompt, aspectRatio, targetWidth, targetHeight, toolName) {
  // =========================================================================
  // Tool: smart_edit_wan27 (Wan 2.7 image editing)
  //
  // Inputs (ORDER MATTERS — match the tool definition):
  //   [0] STRING — editing prompt
  //   [1] STRING — aspect ratio (e.g. "9:16", "1:1", "4:3")
  //   [2] STRING — size ("1K" or "2K")
  //   [3] ARRAY  — source images as [{ url, mimeType }]
  //
  // To use a different tool, call GET /api/generate-ai and adjust inputs.
  // =========================================================================

  const sourceImages = [{ url: imageDisplayUrl, mimeType: mimeType }];

  const inputs = [
    { type: 'STRING', value: prompt },                            // [0] editing prompt
    { type: 'STRING', value: aspectRatio || '9:16' },            // [1] aspect ratio
    { type: 'STRING', value: '1K' },                              // [2] size
    { type: 'ARRAY',  value: sourceImages },                      // [3] source images
  ];

  // Build task body — include explicit width/height when available so
  // Tensor.art renders at the exact target resolution (multiples of 8).
  const taskBody = {
    toolName: toolName || TENSOR_TOOL_NAME,
    inputs,
  };
  if (targetWidth && targetHeight) {
    taskBody.width = targetWidth;
    taskBody.height = targetHeight;
  }

  const resp = await tensorApiPost('task', taskBody);

  const task = resp.data?.task;
  if (!task?.id) throw new Error('Gagal membuat task di Tensor.art.');

  return task;
}

// =========================================================================
// POLL — wait for task to finish (FINISH | EXCEPTION | CANCELED)
// =========================================================================

const TERMINAL_STATUSES = new Set(['FINISH', 'EXCEPTION', 'CANCELED']);

async function pollTaskUntilDone(taskId) {
  for (let attempt = 1; attempt <= POLL_MAX_ATTEMPTS; attempt++) {
    const resp = await tensorApiPost('task/query', { taskIds: [taskId] });
    const task = resp.data?.tasks?.[0];

    if (!task) throw new Error('Task tidak ditemukan di Tensor.art.');

    const status = task.status;
    console.log(`[Tensor.art] Poll #${attempt}/${POLL_MAX_ATTEMPTS} — status: ${status}`);

    if (TERMINAL_STATUSES.has(status)) {
      console.log(`[Tensor.art] Task finished with status: ${status}`);
      console.log('[Tensor.art] Full task result:', JSON.stringify(task).slice(0, 3000));
      if (status === 'FINISH') return task;
      if (status === 'EXCEPTION')
        throw new Error(`Tensor.art task gagal: ${JSON.stringify(task).slice(0, 500)}`);
      if (status === 'CANCELED') throw new Error('Tensor.art task dibatalkan.');
    }

    await new Promise((r) => setTimeout(r, POLL_INTERVAL_MS));
  }

  throw new Error(`Timeout: Tensor.art task tidak selesai dalam ${POLL_MAX_ATTEMPTS * POLL_INTERVAL_MS / 1000}s.`);
}

// =========================================================================
// EXTRACT IMAGE — pull final image URL from task outputs
// =========================================================================

function extractResultImageUrl(task) {
  console.log('[Tensor.art] Full task result:', JSON.stringify(task).slice(0, 3000));

  // 1. Check task.outputs array
  const outputs = task.outputs || [];
  for (const output of outputs) {
    if (output.type === 'FILE') {
      // Try multiple possible field names
      const url = output.value || output.url || output.imageUrl || output.image || output.href;
      if (url) return url;
    }
  }

  // 2. Check task.images array
  if (task.images?.length > 0) {
    const img = task.images[0];
    if (typeof img === 'string') return img;
    if (img.url) return img.url;
    if (img.value) return img.value;
  }

  // 3. Check task.result
  if (task.result) {
    const r = task.result;
    if (typeof r === 'string') return r;
    if (r.url) return r.url;
    if (r.imageUrl) return r.imageUrl;
    if (r.outputs?.length > 0) {
      const url = r.outputs[0].value || r.outputs[0].url;
      if (url) return url;
    }
  }

  // 4. Deep scan for any URL in the task object
  const taskStr = JSON.stringify(task);
  const urlMatch = taskStr.match(/https?:\/\/[^\s"']+\.(?:png|jpg|jpeg|webp)[^\s"']*/i);
  if (urlMatch) return urlMatch[0];

  // 5. Check for any key containing 'url' or 'image' at the top level
  for (const [key, val] of Object.entries(task)) {
    if (typeof val === 'string' && val.startsWith('http') && (key.includes('url') || key.includes('image') || key.includes('result'))) {
      return val;
    }
  }

  throw new Error(`Tidak ada gambar ditemukan di output Tensor.art task. Task keys: ${Object.keys(task).join(', ')}`);
}

// =========================================================================
// GET — debug endpoint: list all available Tensor.art tools
// =========================================================================

export async function GET() {
  if (!TENSOR_API_KEY) {
    return NextResponse.json({ error: 'TENSOR_API_KEY belum diset di .env.local.' }, { status: 500 });
  }

  try {
    const resp = await tensorApiPost('tool/list', {});
    return NextResponse.json(resp.data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// =========================================================================
// POST — main generation endpoint (called by Kiosk / Workshop frontend)
// =========================================================================

export async function POST(request) {
  const attemptLog = [];

  try {
    const body = await request.json();
    const {
      prompt: userPrompt = '',
      category = 'KARTUN 3D',
      imageBase64,
      filterMode,
      faceMode,
      toolName,
      aspectRatio: requestedAspectRatio,
      targetWidth: requestedTargetWidth,
      targetHeight: requestedTargetHeight,
    } = body;

    // --- Compute target resolution (multiples of 8) ---
    let aspectRatio = requestedAspectRatio;
    let targetWidth = requestedTargetWidth;
    let targetHeight = requestedTargetHeight;

    // If dimensions not provided, compute from aspect ratio string
    if (!targetWidth || !targetHeight) {
      const mapped = mapToTensorArtResolution(1080, 1920); // default portrait
      targetWidth = mapped.width;
      targetHeight = mapped.height;
      aspectRatio = aspectRatio || mapped.aspectRatio;
    }

    // Always ensure aspect ratio label is present
    if (!aspectRatio) {
      aspectRatio = closestAspectRatio(targetWidth, targetHeight);
    }

    // --- Validate input ---
    const validationError = validateRealPhoto(imageBase64);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError, attemptLog },
        { status: 400 },
      );
    }

    if (!TENSOR_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'TENSOR_API_KEY belum diset di .env.local.', attemptLog },
        { status: 500 },
      );
    }

    // --- Step 1: Upload webcam photo to Tensor.art R2 ---
    attemptLog.push({ step: 'upload', status: 'in_progress' });
    const { mimeType: imgMime, cleanBase64 } = parseBase64Image(imageBase64);
    const imageDisplayUrl = await uploadImageToTensor(cleanBase64, imgMime);
    attemptLog.push({ step: 'upload', status: 'success' });

    // --- Step 2: Build enhanced prompt ---
    const finalPrompt = buildEnhancedPrompt(userPrompt, category, filterMode, faceMode);
    attemptLog.push({ step: 'prompt', status: 'success', prompt: finalPrompt });

    // --- Step 3: Create editing task ---
    attemptLog.push({ step: 'create_task', status: 'in_progress' });
    const task = await createGenerationTask(imageDisplayUrl, imgMime, finalPrompt, aspectRatio, targetWidth, targetHeight, toolName);
    attemptLog.push({ step: 'create_task', status: 'success', taskId: task.id });

    // --- Step 4: Poll until done ---
    attemptLog.push({ step: 'poll', status: 'in_progress' });
    const resultTask = await pollTaskUntilDone(task.id);
    attemptLog.push({ step: 'poll', status: 'success' });

    // --- Step 5: Extract result image URL ---
    const resultImageUrl = extractResultImageUrl(resultTask);
    attemptLog.push({ step: 'extract', status: 'success' });

    return NextResponse.json({
      success: true,
      provider: 'Tensor.art',
      toolName: toolName || TENSOR_TOOL_NAME,
      imageUrl: resultImageUrl,
      prompt: finalPrompt,
      category,
      aspectRatio: aspectRatio || '9:16',
      targetWidth,
      targetHeight,
      attemptLog,
    });
  } catch (error) {
    console.error('[Tensor.art API] Route error:', error);
    attemptLog.push({ step: 'error', message: error.message });

    return NextResponse.json(
      { success: false, error: error.message || 'Gagal generate gambar AI.', attemptLog },
      { status: 500 },
    );
  }
}
