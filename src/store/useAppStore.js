import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as api from '@/lib/api';

export const useAppStore = create(
  persist(
    (set, get) => ({
      frames: [],
      themes: [],
      categories: [],
      aiPresets: [],
      history: [],
      dataLoaded: false,

      currentSession: {
        category: '',
        theme: '',
        themePrompt: '',
        toolName: 'smart_edit_wan27',
        visitorName: '',
        faceMode: 'asli',
        filterMode: 'normal',
        capturedImage: null,
        capturedImages: [],
        capturedWidth: 0,
        capturedHeight: 0,
        cutCount: 1,
        frameUrl: '',
        finalResultImage: null,
        recordId: null,
      },

      loadDataFromServer: async () => {
        try {
          const [frames, themes, categories, aiPresets, history] = await Promise.all([
            api.fetchAllFrames().catch(() => []),
            api.fetchAllThemes().catch(() => []),
            api.fetchAllCategories().catch(() => []),
            api.fetchAllAiPresets().catch(() => []),
            api.fetchAllHistory().catch(() => []),
          ]);

          // Merge any offline history records that were saved to localStorage
          // when the API was unavailable
          let mergedHistory = [...history];
          try {
            const offlineRecords = JSON.parse(localStorage.getItem('photobrut_offline_history') || '[]');
            if (offlineRecords.length > 0) {
              const existingIds = new Set(history.map((h) => h.id));
              const newOffline = offlineRecords.filter((r) => !existingIds.has(r.id));

              // Re-upload offline records to the server database
              for (const record of newOffline) {
                try {
                  await api.createHistoryRecord(record);
                  mergedHistory.unshift(record);
                } catch (e) {
                  console.warn('Failed to re-upload offline record:', e);
                  mergedHistory.unshift(record);
                }
              }

              // Clear offline storage after successful merge
              if (newOffline.length > 0) {
                localStorage.removeItem('photobrut_offline_history');
              }
            }
          } catch (e) {
            console.warn('Failed to read offline history:', e);
          }

          set({ frames, themes, categories, aiPresets, history: mergedHistory, dataLoaded: true });
        } catch (err) {
          console.warn('Failed to load data from server:', err);
          set({ dataLoaded: true });
        }
      },

      setFrames: (frames) =>
        set({ frames: Array.isArray(frames) ? frames : [] }),

      addFrame: (frame) =>
        set((state) => {
          const newFrame = {
            id: Date.now().toString(),
            name: typeof frame === 'string' ? frame : (frame.name || 'Frame Baru'),
            url: (typeof frame === 'object' && frame.url) || '',
            category: (typeof frame === 'object' && frame.category) || 'KARTUN 3D',
            cutCount: (typeof frame === 'object' && frame.cutCount) ? Number(frame.cutCount) : 1,
            layoutStyle: (typeof frame === 'object' && frame.layoutStyle) || 'single',
            resolution: (typeof frame === 'object' && frame.resolution) || '1080x1920',
            orientation: (typeof frame === 'object' && frame.orientation) || 'portrait',
            margin: (typeof frame === 'object' && frame.margin !== undefined) ? Number(frame.margin) : 0,
            marginSide: (typeof frame === 'object' && frame.marginSide !== undefined) ? Number(frame.marginSide) : 0,
            gap: (typeof frame === 'object' && frame.gap !== undefined) ? Number(frame.gap) : 16,
            gapX: (typeof frame === 'object' && frame.gapX !== undefined) ? Number(frame.gapX) : 16,
            isActive: typeof frame === 'object' && frame.isActive !== undefined ? frame.isActive : true,
          };

          api.createFrame(newFrame).catch(() => {});

          return { frames: [...state.frames, newFrame] };
        }),

      updateFrame: (id, updatedData) =>
        set((state) => {
          const updatedFrames = state.frames.map((f) => {
            if (f.id === id) {
              const merged = { ...f, ...updatedData };
              api.updateFrame(id, merged).catch(() => {});
              return merged;
            }
            return f;
          });
          return { frames: updatedFrames };
        }),

      deleteFrame: (id) =>
        set((state) => {
          api.deleteFrame(id).catch(() => {});
          return { frames: state.frames.filter((f) => f.id !== id) };
        }),

      toggleFrameStatus: (id) =>
        set((state) => {
          const updatedFrames = state.frames.map((f) => {
            if (f.id === id) {
              const merged = { ...f, isActive: !f.isActive };
              api.updateFrame(id, merged).catch(() => {});
              return merged;
            }
            return f;
          });
          return { frames: updatedFrames };
        }),

      addTheme: (themeData) =>
        set((state) => {
          const newTheme = {
            id: Date.now().toString(),
            category: themeData.category || 'KARTUN 3D',
            name: themeData.name || 'STYLE BARU',
            prompt: themeData.prompt || '',
            url: themeData.url || '',
            toolName: themeData.toolName || 'smart_edit_wan27',
            cutCount: themeData.cutCount ? Number(themeData.cutCount) : 1,
            isActive: themeData.isActive !== undefined ? themeData.isActive : true,
          };

          api.createTheme(newTheme).catch(() => {});

          return { themes: [...state.themes, newTheme] };
        }),

      updateTheme: (id, updatedData) =>
        set((state) => {
          const updatedThemes = state.themes.map((t) => {
            if (t.id === id) {
              const merged = { ...t, ...updatedData };
              api.updateTheme(id, merged).catch(() => {});
              return merged;
            }
            return t;
          });
          return { themes: updatedThemes };
        }),

      deleteTheme: (id) =>
        set((state) => {
          api.deleteTheme(id).catch(() => {});
          return { themes: state.themes.filter((t) => t.id !== id) };
        }),

      toggleThemeStatus: (id) =>
        set((state) => {
          const updatedThemes = state.themes.map((t) => {
            if (t.id === id) {
              const merged = { ...t, isActive: !t.isActive };
              api.updateTheme(id, merged).catch(() => {});
              return merged;
            }
            return t;
          });
          return { themes: updatedThemes };
        }),

      setHistory: (records) =>
        set({ history: Array.isArray(records) ? records : [] }),

      addCategory: (catData) =>
        set((state) => {
          const newCat = {
            id: Date.now().toString(),
            name: catData.name || 'New Category',
            imageUrl: catData.imageUrl || '',
            isActive: catData.isActive !== undefined ? catData.isActive : true,
          };
          api.createCategory(newCat).catch(() => {});
          return { categories: [...state.categories, newCat] };
        }),

      updateCategory: (id, updatedData) =>
        set((state) => {
          const updated = state.categories.map((c) => {
            if (c.id === id) {
              const merged = { ...c, ...updatedData };
              api.updateCategory(id, merged).catch(() => {});
              return merged;
            }
            return c;
          });
          return { categories: updated };
        }),

      deleteCategory: (id) =>
        set((state) => {
          const cat = state.categories.find((c) => c.id === id);
          api.deleteCategory(id).catch(() => {});
          return {
            categories: state.categories.filter((c) => c.id !== id),
            themes: cat ? state.themes.filter((t) => t.category !== cat.name) : state.themes,
            aiPresets: cat ? state.aiPresets.filter((p) => p.category !== cat.name) : state.aiPresets,
            frames: cat ? state.frames.filter((f) => f.category !== cat.name) : state.frames,
          };
        }),

      addAiPresetsBulk: (category, presets) =>
        set((state) => {
          const newPresets = presets.map((p, i) => ({
            id: Date.now().toString() + '_' + i,
            category,
            label: p.label || '',
            prompt: p.prompt || '',
            isActive: true,
          }));

          api.createAiPresetsBulk(category, presets).catch(() => {});

          const otherPresets = state.aiPresets.filter((p) => p.category !== category);
          return { aiPresets: [...otherPresets, ...newPresets] };
        }),

      updateAiPreset: (id, updatedData) =>
        set((state) => {
          const updated = state.aiPresets.map((p) => {
            if (p.id === id) {
              const merged = { ...p, ...updatedData };
              api.updateAiPreset(id, merged).catch(() => {});
              return merged;
            }
            return p;
          });
          return { aiPresets: updated };
        }),

      deleteAiPreset: (id) =>
        set((state) => {
          api.deleteAiPreset(id).catch(() => {});
          return { aiPresets: state.aiPresets.filter((p) => p.id !== id) };
        }),

      deleteAiPresetsByCategory: (category) =>
        set((state) => {
          api.deleteAiPresetsByCategory(category).catch(() => {});
          return { aiPresets: state.aiPresets.filter((p) => p.category !== category) };
        }),

      addHistoryRecord: (sessionOverride) =>
        set((state) => {
          const session = sessionOverride || state.currentSession;
          const now = new Date();
          const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
          const newRecord = {
            id: session.recordId || `rec_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            visitorName: session.visitorName || 'Pengunjung Anonim',
            themeName: session.theme || 'Default',
            category: session.category || 'KARTUN 3D',
            timestamp: timeStr,
            imageUrl: session.finalResultImage || session.capturedImage || (session.capturedImages && session.capturedImages[0]) || '',
            createdAt: now.toISOString(),
          };

          api.createHistoryRecord(newRecord).catch(() => {});

          const existingIds = new Set(state.history.map((h) => h.id));
          if (existingIds.has(newRecord.id)) {
            return {
              history: state.history.map((h) => (h.id === newRecord.id ? newRecord : h)),
            };
          }

          return { history: [newRecord, ...state.history] };
        }),

      deleteHistoryRecord: (id) =>
        set((state) => {
          api.deleteHistoryRecord(id).catch(() => {});
          return { history: state.history.filter((h) => h.id !== id) };
        }),

      clearHistory: () =>
        set(() => {
          api.clearAllHistory().catch(() => {});
          return { history: [] };
        }),

      setSessionData: (data) =>
        set((state) => ({
          currentSession: { ...state.currentSession, ...data },
        })),

      clearSession: () =>
        set({
          currentSession: {
            category: '',
            theme: '',
            themePrompt: '',
            toolName: 'smart_edit_wan27',
            visitorName: '',
            faceMode: 'asli',
            filterMode: 'normal',
            capturedImage: null,
            capturedImages: [],
            capturedWidth: 0,
            capturedHeight: 0,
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
            return localStorage.getItem(name);
          } catch {
            return null;
          }
        },
        setItem: (name, value) => {
          if (typeof window === 'undefined') return;
          try {
            localStorage.setItem(name, value);
          } catch (e) {}
        },
        removeItem: (name) => {
          if (typeof window === 'undefined') return;
          try {
            localStorage.removeItem(name);
          } catch {}
        },
      })),
      partialize: (state) => ({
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
