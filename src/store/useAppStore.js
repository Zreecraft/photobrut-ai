import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
  // Admin Data
  frames: [
    { id: '1', name: 'Frame Vertical Neon 9:16', url: '/frames/frame1.png', isActive: true },
    { id: '2', name: 'Frame Retro Cyber 16:9', url: '/frames/frame2.png', isActive: true },
    { id: '3', name: 'Frame Minimalist White 1:1', url: '/frames/frame3.png', isActive: false },
    { id: '4', name: 'Frame Classic Photo 9:16', url: '/frames/frame4.png', isActive: true },
  ],
  themes: [
    { id: '1', category: 'KARTUN 3D', name: 'GHIBLI', prompt: 'Studio Ghibli anime style, vibrant colors', isActive: true },
    { id: '2', category: 'KARTUN 3D', name: 'KOMIK', prompt: 'Monochrome comic book style, high contrast', isActive: true },
    { id: '3', category: 'KARTUN 3D', name: 'PIXAR', prompt: '3D animation movie render style, cute face', isActive: true },
    { id: '4', category: 'KARTUN 3D', name: 'PIXEL', prompt: '8-bit retro gaming arcade pixel art', isActive: true },
    { id: '5', category: 'PROFESI', name: 'ASTRONAUT', prompt: 'Futuristic space astronaut in cosmic nebula', isActive: true },
    { id: '6', category: 'PROFESI', name: 'DOKTER', prompt: 'Medical doctor in modern hospital lab coat', isActive: true },
    { id: '7', category: 'PROFESI', name: 'PILOT', prompt: 'Airline pilot captain in cockpit uniform', isActive: true },
    { id: '8', category: 'PROFESI', name: 'PEMBALAP', prompt: 'Formula racing driver in sleek suit', isActive: true },
  ],
  history: [
    { id: 'h1', visitorName: 'Budi Santoso', themeName: 'GHIBLI', category: 'KARTUN 3D', timestamp: '14:32 WIB' },
    { id: 'h2', visitorName: 'Siti Rahma', themeName: 'ASTRONAUT', category: 'PROFESI', timestamp: '14:15 WIB' },
    { id: 'h3', visitorName: 'Andi Pratama', themeName: 'PIXAR', category: 'KARTUN 3D', timestamp: '13:50 WIB' },
    { id: 'h4', visitorName: 'Rina Wijaya', themeName: 'DOKTER', category: 'PROFESI', timestamp: '13:20 WIB' },
  ],

  // Kiosk Session Data (Temporary)
  currentSession: {
    category: '',
    theme: '',
    visitorName: '',
    faceMode: 'asli',
    capturedImage: null,
  },

  // Actions
  addFrame: (frame) =>
    set((state) => ({
      frames: [
        ...state.frames,
        {
          id: Date.now().toString(),
          name: typeof frame === 'string' ? frame : (frame.name || 'Frame Baru'),
          url: (typeof frame === 'object' && frame.url) || '',
          isActive: typeof frame === 'object' && frame.isActive !== undefined ? frame.isActive : true,
        },
      ],
    })),

  toggleFrameStatus: (id) =>
    set((state) => ({
      frames: state.frames.map((f) =>
        f.id === id ? { ...f, isActive: !f.isActive } : f
      ),
    })),

  addTheme: (themeData) =>
    set((state) => ({
      themes: [
        ...state.themes,
        {
          id: Date.now().toString(),
          category: themeData.category || 'KARTUN 3D',
          name: themeData.name || 'STYLE BARU',
          prompt: themeData.prompt || '',
          isActive: themeData.isActive !== undefined ? themeData.isActive : true,
        },
      ],
    })),

  toggleThemeStatus: (id) =>
    set((state) => ({
      themes: state.themes.map((t) =>
        t.id === id ? { ...t, isActive: !t.isActive } : t
      ),
    })),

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
      };
      return {
        history: [newRecord, ...state.history],
      };
    }),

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
        faceMode: '',
        capturedImage: null,
      },
    }),
}));
