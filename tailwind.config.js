    /** @type {import('tailwindcss').Config} */
    module.exports = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
        // Mengatur Font Khusus
        fontFamily: {
            sans: ['var(--font-inter)'],     // Font elegan untuk Admin (SaaS)
            brutal: ['var(--font-archivo)'], // Font tebal & kaku untuk Kiosk (Brutalist)
        },
        // Mengunci Warna Utama
        colors: {
            royal: '#0024C1',
            gold: '#FFD700',
        },
        // Menambahkan Animasi Kustom
        animation: {
            'marquee': 'marquee 15s linear infinite',
            'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        },
        keyframes: {
            marquee: {
            '0%': { transform: 'translateX(100%)' },
            '100%': { transform: 'translateX(-100%)' },
            }
        }
        },
    },
    plugins: [],
    };