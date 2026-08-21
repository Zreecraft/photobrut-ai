import { Inter, Archivo_Black } from 'next/font/google';
import './globals.css';

// 1. Setup Font Admin (Elegan & Bersih)
const inter = Inter({ 
  subsets: ['latin'], 
  variable: '--font-inter',
  display: 'swap',
});

// 2. Setup Font Kiosk (Sangat Tebal & Kaku)
const archivoBlack = Archivo_Black({ 
  weight: '400', 
  subsets: ['latin'], 
  variable: '--font-archivo',
  display: 'swap',
});

export const metadata = {
  title: 'PHOTOBRUT AI',
  description: 'Enterprise AI Photo Booth',
};

export default function RootLayout({ children }) {
  return (
    // Memasukkan kedua font ke dalam tag HTML agar bisa dibaca Tailwind
    <html lang="id" className={`${inter.variable} ${archivoBlack.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}