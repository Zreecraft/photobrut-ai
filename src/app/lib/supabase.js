import { createClient } from '@supabase/supabase-js';
import {
  saveHistoryToIndexedDB,
  getAllHistoryFromIndexedDB,
  deleteHistoryFromIndexedDB,
  clearIndexedDBHistory,
  saveFrameToIndexedDB,
  getAllFramesFromIndexedDB,
  deleteFrameFromIndexedDB,
} from '@/utils/photoDb';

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
      console.warn('Supabase Storage upload warning:', error.message);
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
 * Save history session to Supabase 'history_sessions' table AND IndexedDB
 */
export async function saveSessionRecord(sessionData) {
  const recordId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

  const record = {
    id: recordId,
    visitor_name: sessionData.visitorName || 'Pengunjung Anonim',
    theme_name: sessionData.theme || 'Default',
    category: sessionData.category || 'KARTUN 3D',
    image_url: sessionData.finalResultImage || sessionData.capturedImage || '',
    created_at: now.toISOString(),
  };

  const storeRecord = {
    id: recordId,
    visitorName: record.visitor_name,
    themeName: record.theme_name,
    category: record.category,
    timestamp: timeStr,
    imageUrl: record.image_url,
    createdAt: record.created_at,
  };

  await saveHistoryToIndexedDB(storeRecord);

  try {
    const { error } = await supabase
      .from('history_sessions')
      .insert([record]);

    if (error) {
      console.warn('Supabase DB save record warning:', error.message);
    }
  } catch (err) {
    console.warn('Supabase DB save error:', err);
  }

  return recordId;
}

/**
 * Fetch all session history records from BOTH Supabase Cloud & IndexedDB Local Storage
 */
export async function fetchAllSessionRecords() {
  const combinedMap = new Map();

  try {
    const localRecords = await getAllHistoryFromIndexedDB();
    localRecords.forEach((item) => {
      combinedMap.set(item.id, item);
    });
  } catch (e) {
    console.warn('Error fetching IndexedDB records:', e);
  }

  try {
    const { data, error } = await supabase
      .from('history_sessions')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      data.forEach((row) => {
        const dateObj = new Date(row.created_at);
        const timeStr = isNaN(dateObj.getTime())
          ? '00:00 WIB'
          : `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')} WIB`;

        const recordItem = {
          id: row.id,
          visitorName: row.visitor_name || 'Pengunjung Anonim',
          themeName: row.theme_name || 'Default',
          category: row.category || 'KARTUN 3D',
          timestamp: timeStr,
          imageUrl: row.image_url || '',
          createdAt: row.created_at,
        };

        if (combinedMap.has(row.id)) {
          const local = combinedMap.get(row.id);
          combinedMap.set(row.id, {
            ...recordItem,
            imageUrl: row.image_url || local.imageUrl,
          });
        } else {
          combinedMap.set(row.id, recordItem);
        }
      });
    }
  } catch (e) {
    console.warn('Error fetching Supabase DB records:', e);
  }

  const allRecords = Array.from(combinedMap.values());
  allRecords.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  return allRecords;
}

export async function deleteSessionRecordFromDB(id) {
  await deleteHistoryFromIndexedDB(id);
  try {
    await supabase.from('history_sessions').delete().eq('id', id);
  } catch (e) {}
}

export async function clearAllSessionRecordsFromDB() {
  await clearIndexedDBHistory();
  try {
    await supabase.from('history_sessions').delete().neq('id', '0');
  } catch (e) {}
}

export async function getSessionRecord(id) {
  if (!id) return null;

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

  try {
    const localRecords = await getAllHistoryFromIndexedDB();
    const found = localRecords.find((r) => r.id === id);
    if (found) return found;
  } catch (e) {}

  return null;
}

/**
 * FRAME OPERATIONS (Supabase DB + IndexedDB)
 */
export async function saveFrameRecord(frame) {
  // Always save frame (including base64 PNG data) to IndexedDB locally
  await saveFrameToIndexedDB(frame);

  // Try saving metadata & URL to Supabase DB table 'frames_templates' if configured
  try {
    await supabase.from('frames_templates').upsert([{
      id: frame.id,
      name: frame.name,
      url: frame.url,
      category: frame.category,
      cut_count: frame.cutCount,
      layout_style: frame.layoutStyle,
      margin: frame.margin,
      margin_side: frame.marginSide,
      gap: frame.gap,
      gap_x: frame.gapX,
      is_active: frame.isActive,
      created_at: new Date().toISOString(),
    }]);
  } catch (e) {}
}

export async function fetchAllFrames() {
  const combinedMap = new Map();

  // 1. Fetch from IndexedDB local storage first
  try {
    const localFrames = await getAllFramesFromIndexedDB();
    localFrames.forEach((item) => {
      combinedMap.set(item.id, item);
    });
  } catch (e) {}

  // 2. Fetch from Supabase cloud database table 'frames_templates'
  try {
    const { data, error } = await supabase
      .from('frames_templates')
      .select('*');

    if (!error && data) {
      data.forEach((row) => {
        const frameItem = {
          id: row.id,
          name: row.name,
          url: row.url,
          category: row.category,
          cutCount: row.cut_count,
          layoutStyle: row.layout_style,
          margin: row.margin,
          marginSide: row.margin_side,
          gap: row.gap,
          gapX: row.gap_x,
          isActive: row.is_active !== undefined ? row.is_active : true,
        };

        if (combinedMap.has(row.id)) {
          const local = combinedMap.get(row.id);
          combinedMap.set(row.id, {
            ...frameItem,
            url: row.url || local.url,
          });
        } else {
          combinedMap.set(row.id, frameItem);
        }
      });
    }
  } catch (e) {}

  return Array.from(combinedMap.values());
}

export async function deleteFrameRecordFromDB(id) {
  await deleteFrameFromIndexedDB(id);
  try {
    await supabase.from('frames_templates').delete().eq('id', id);
  } catch (e) {}
}