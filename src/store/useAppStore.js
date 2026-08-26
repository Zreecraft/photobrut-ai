import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAppStore = create(
  persist(
    (set, get) => ({
      // Admin Data (Empty by default as requested)
      frames: [],
      themes: [],
      history: [],

      // Kiosk Session Data (Temporary)
      currentSession: {
        category: '',
        theme: '',
        visitorName: '',
        faceMode: 'asli',
        filterMode: 'normal',
        capturedImage: null,
        capturedImages: [],
        cutCount: 1,
        frameUrl: '',
        finalResultImage: null,
        recordId: null,
      },

      // Actions for Frames
      addFrame: (frame) =>
        set((state) => ({
          frames: [
            ...state.frames,
            {
              id: Date.now().toString(),
              name: typeof frame === 'string' ? frame : (frame.name || 'Frame Baru'),
              url: (typeof frame === 'object' && frame.url) || '',
              category: (typeof frame === 'object' && frame.category) || 'KARTUN 3D',
              cutCount: (typeof frame === 'object' && frame.cutCount) ? Number(frame.cutCount) : 1,
              layoutStyle: (typeof frame === 'object' && frame.layoutStyle) || 'single',
              margin: (typeof frame === 'object' && frame.margin !== undefined) ? Number(frame.margin) : 0,
              marginSide: (typeof frame === 'object' && frame.marginSide !== undefined) ? Number(frame.marginSide) : 0,
              gap: (typeof frame === 'object' && frame.gap !== undefined) ? Number(frame.gap) : 16,
              gapX: (typeof frame === 'object' && frame.gapX !== undefined) ? Number(frame.gapX) : 16,
              isActive: typeof frame === 'object' && frame.isActive !== undefined ? frame.isActive : true,
            },
          ],
        })),

      updateFrame: (id, updatedData) =>
        set((state) => ({
          frames: state.frames.map((f) =>
            f.id === id ? { ...f, ...updatedData } : f
          ),
        })),

      deleteFrame: (id) =>
        set((state) => ({
          frames: state.frames.filter((f) => f.id !== id),
        })),

      toggleFrameStatus: (id) =>
        set((state) => ({
          frames: state.frames.map((f) =>
            f.id === id ? { ...f, isActive: !f.isActive } : f
          ),
        })),

      // Actions for Themes
      addTheme: (themeData) =>
        set((state) => ({
          themes: [
            ...state.themes,
            {
              id: Date.now().toString(),
              category: themeData.category || 'KARTUN 3D',
              name: themeData.name || 'STYLE BARU',
              prompt: themeData.prompt || '',
              url: themeData.url || '',
              cutCount: themeData.cutCount ? Number(themeData.cutCount) : 1,
              isActive: themeData.isActive !== undefined ? themeData.isActive : true,
            },
          ],
        })),

      updateTheme: (id, updatedData) =>
        set((state) => ({
          themes: state.themes.map((t) =>
            t.id === id ? { ...t, ...updatedData } : t
          ),
        })),

      deleteTheme: (id) =>
        set((state) => ({
          themes: state.themes.filter((t) => t.id !== id),
        })),

      toggleThemeStatus: (id) =>
        set((state) => ({
          themes: state.themes.map((t) =>
            t.id === id ? { ...t, isActive: !t.isActive } : t
          ),
        })),

      // Actions for History
      addHistoryRecord: (sessionOverride) =>
        set((state) => {
          const session = sessionOverride || state.currentSession;
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
          const newRecord = {
            id: Date.now().toString(),
            visitorName: session.visitorName || 'Pengunjung Anonim',
            themeName: session.theme || 'Default',
            category: session.category || 'KARTUN 3D',
            timestamp: timeStr,
            imageUrl: session.finalResultImage || session.capturedImage || (session.capturedImages && session.capturedImages[0]) || '',
          };
          return {
            history: [newRecord, ...state.history],
          };
        }),

      deleteHistoryRecord: (id) =>
        set((state) => ({
          history: state.history.filter((h) => h.id !== id),
        })),

      clearHistory: () =>
        set({ history: [] }),

      // Actions for Session
      setSessionData: (data) =>
        set((state) => ({
          currentSession: {
            ...state.currentSession,
            ...data,
          },
        })),

      clearSession: () =>
        set({
          currentSession: {
            category: '',
            theme: '',
            visitorName: '',
            faceMode: 'asli',
            filterMode: 'normal',
            capturedImage: null,
            capturedImages: [],
            cutCount: 1,
            frameUrl: '',
            finalResultImage: null,
            recordId: null,
          },
        }),
    }),
    {
      name: 'photobrut_ai_storage',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          if (typeof window === 'undefined') return null;
          try {
            const raw = localStorage.getItem(name);
            const backupFramesRaw = localStorage.getItem('photobrut_frames_v2');
            let backupFrames = [];
            if (backupFramesRaw) {
              try { backupFrames = JSON.parse(backupFramesRaw); } catch(e) {}
            }

            if (!raw && backupFrames.length > 0) {
              return JSON.stringify({ state: { frames: backupFrames, themes: [], history: [], currentSession: {} } });
            }

            if (raw && backupFrames.length > 0) {
              try {
                const parsed = JSON.parse(raw);
                if (parsed?.state) {
                  const existingIds = new Set((parsed.state.frames || []).map((f) => f.id));
                  const missingFrames = backupFrames.filter((bf) => !existingIds.has(bf.id));
                  if (missingFrames.length > 0) {
                    parsed.state.frames = [...(parsed.state.frames || []), ...missingFrames];
                  }
                  return JSON.stringify(parsed);
                }
              } catch (e) {}
            }
            return raw;
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return;
          try {
            const data = JSON.parse(value);
            if (data?.state?.frames && Array.isArray(data.state.frames) && data.state.frames.length > 0) {
              try {
                localStorage.setItem('photobrut_frames_v2', JSON.stringify(data.state.frames));
              } catch (e) {}
            }
            localStorage.setItem(name, value);
          } catch (e) {
            try {
              const data = JSON.parse(value);
              if (data?.state) {
                data.state.history = [];
                if (data.state.frames && Array.isArray(data.state.frames)) {
                  try {
                    localStorage.setItem('photobrut_frames_v2', JSON.stringify(data.state.frames));
                  } catch (err) {}
                }
                localStorage.setItem(name, JSON.stringify(data));
              }
            } catch (err) {}
          }
        },
        removeItem: (name) => {
          if (typeof window === 'undefined') return;
          try {
            localStorage.removeItem(name);
          } catch {}
        },
      })),
      partialize: (state) => ({
        frames: state.frames,
        themes: state.themes,
        history: state.history.slice(0, 5).map((h) => ({
          ...h,
          imageUrl: h.imageUrl && h.imageUrl.startsWith('http') ? h.imageUrl : '',
        })),
        currentSession: {
          category: state.currentSession.category,
          theme: state.currentSession.theme,
          visitorName: state.currentSession.visitorName,
          faceMode: state.currentSession.faceMode,
          filterMode: state.currentSession.filterMode,
          cutCount: state.currentSession.cutCount,
          frameUrl: state.currentSession.frameUrl,
          recordId: state.currentSession.recordId,
        },
      }),
    }
  )
);



