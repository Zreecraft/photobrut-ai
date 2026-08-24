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
          },
        }),
    }),
    {
      name: 'photobrut_ai_storage',
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          if (typeof window === 'undefined') return null;
          try {
            return localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return;
          try {
            localStorage.setItem(name, value);
          } catch (e) {
            console.warn('Storage quota exceeded, safely pruning history:', e);
            try {
              const data = JSON.parse(value);
              if (data?.state) {
                if (Array.isArray(data.state.history)) {
                  data.state.history = data.state.history.slice(0, 3);
                }
                if (data.state.currentSession) {
                  data.state.currentSession.capturedImages = [];
                }
                localStorage.setItem(name, JSON.stringify(data));
              }
            } catch (err) {
              // Ignore to prevent breaking the application
            }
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
        history: state.history.slice(0, 10),
        currentSession: {
          ...state.currentSession,
          capturedImages: [],
        },
      }),
    }
  )
);



