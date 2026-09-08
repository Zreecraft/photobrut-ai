const API_BASE = '/api';

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API Error ${res.status}`);
  }
  return res.json();
}

export async function fetchAllFrames() {
  return request('/frames');
}

export async function createFrame(frame) {
  return request('/frames', {
    method: 'POST',
    body: JSON.stringify(frame),
  });
}

export async function updateFrame(id, data) {
  return request(`/frames/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteFrame(id) {
  return request(`/frames/${id}`, { method: 'DELETE' });
}

export async function fetchAllHistory() {
  return request('/history');
}

export async function createHistoryRecord(record) {
  return request('/history', {
    method: 'POST',
    body: JSON.stringify(record),
  });
}

export async function deleteHistoryRecord(id) {
  return request(`/history/${id}`, { method: 'DELETE' });
}

export async function clearAllHistory() {
  return request('/history', { method: 'DELETE' });
}

export async function fetchAllThemes() {
  return request('/themes');
}

export async function createTheme(theme) {
  return request('/themes', {
    method: 'POST',
    body: JSON.stringify(theme),
  });
}

export async function updateTheme(id, data) {
  return request(`/themes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteTheme(id) {
  return request(`/themes/${id}`, { method: 'DELETE' });
}

export async function uploadFile(file, type = 'frame') {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);

  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Upload failed ${res.status}`);
  }
  return res.json();
}

export async function getSessionRecord(id) {
  return request(`/history/${id}`);
}

export async function fetchAllCategories() {
  return request('/categories');
}

export async function createCategory(category) {
  return request('/categories', {
    method: 'POST',
    body: JSON.stringify(category),
  });
}

export async function updateCategory(id, data) {
  return request(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id) {
  return request(`/categories/${id}`, { method: 'DELETE' });
}

export async function fetchAllAiPresets() {
  return request('/ai-presets');
}

export async function createAiPreset(preset) {
  return request('/ai-presets', {
    method: 'POST',
    body: JSON.stringify(preset),
  });
}

export async function createAiPresetsBulk(category, presets) {
  return request('/ai-presets', {
    method: 'POST',
    body: JSON.stringify({ category, presets }),
  });
}

export async function updateAiPreset(id, data) {
  return request(`/ai-presets/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteAiPreset(id) {
  return request(`/ai-presets/${id}`, { method: 'DELETE' });
}

export async function deleteAiPresetsByCategory(category) {
  return request(`/ai-presets?category=${encodeURIComponent(category)}`, { method: 'DELETE' });
}

export async function enhancePrompts(prompts) {
  return request('/enhance-prompts', {
    method: 'POST',
    body: JSON.stringify({ prompts }),
  });
}
