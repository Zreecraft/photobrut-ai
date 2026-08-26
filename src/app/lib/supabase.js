import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://vqmtlmnoqegpwdixjztn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxbXRsbW5vcWVncHdkaXhqenRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc1NDE1NDUsImV4cCI6MjEwMzExNzU0NX0.CYRQ8uao7gh9TdDBMJgmpqQXA_HEA4HhFenIsMb7700';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Convert base64 data URL to Blob for Supabase storage upload
export function dataURLtoBlob(dataurl) {
  if (!dataurl || !dataurl.includes(',')) return null;
  const arr = dataurl.split(',');
  const mime = arr[0].match(/:(.*?);/)[1];
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Upload result image to Supabase Storage bucket 'photobrut-results'
 */
export async function uploadResultImage(base64Data, fileName) {
  try {
    const blob = dataURLtoBlob(base64Data);
    if (!blob) return null;

    const fileExt = blob.type === 'image/png' ? 'png' : 'jpg';
    const filePath = `${Date.now()}-${fileName || 'result'}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('photobrut-results')
      .upload(filePath, blob, {
        contentType: blob.type,
        upsert: true,
      });

    if (error) {
      console.warn('Supabase Storage upload warning (fallback active):', error.message);
      return null;
    }

    const { data: publicUrlData } = supabase.storage
      .from('photobrut-results')
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || null;
  } catch (err) {
    console.warn('Supabase storage upload error:', err);
    return null;
  }
}

/**
 * Save history session to Supabase 'history_sessions' table
 */
export async function saveSessionRecord(sessionData) {
  const recordId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const record = {
    id: recordId,
    visitor_name: sessionData.visitorName || 'Pengunjung Anonim',
    theme_name: sessionData.theme || 'Default',
    category: sessionData.category || 'KARTUN 3D',
    image_url: sessionData.finalResultImage || sessionData.capturedImage || '',
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('history_sessions')
      .insert([record])
      .select();

    if (error) {
      console.warn('Supabase DB save record warning (using local fallback):', error.message);
    }
  } catch (err) {
    console.warn('Supabase DB save error:', err);
  }

  // Always store in localStorage fallback for offline / immediate lookup
  if (typeof window !== 'undefined') {
    try {
      const existing = JSON.parse(localStorage.getItem('photobrut_records') || '{}');
      existing[recordId] = record;
      localStorage.setItem('photobrut_records', JSON.stringify(existing));
    } catch (e) {}
  }

  return recordId;
}

/**
 * Get history session record by ID (from Supabase or LocalStorage fallback)
 */
export async function getSessionRecord(id) {
  if (!id) return null;

  // 1. Try Supabase DB
  try {
    const { data, error } = await supabase
      .from('history_sessions')
      .select('*')
      .eq('id', id)
      .single();

    if (!error && data) {
      return {
        id: data.id,
        visitorName: data.visitor_name,
        themeName: data.theme_name,
        category: data.category,
        imageUrl: data.image_url,
        createdAt: data.created_at,
      };
    }
  } catch (e) {}

  // 2. Fallback to LocalStorage
  if (typeof window !== 'undefined') {
    try {
      const existing = JSON.parse(localStorage.getItem('photobrut_records') || '{}');
      if (existing[id]) {
        const item = existing[id];
        return {
          id: item.id,
          visitorName: item.visitor_name,
          themeName: item.theme_name,
          category: item.category,
          imageUrl: item.image_url,
          createdAt: item.created_at,
        };
      }
    } catch (e) {}
  }

  return null;
}