import { Inter, Archivo_Black } from 'next/font/google';
import './globals.css';
import DataLoader from '@/components/DataLoader';

const inter = Inter({ 
  subsets: ['latin'], 
  variable: '--font-inter',
  display: 'swap',
});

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
    <html lang="id" className={`${inter.variable} ${archivoBlack.variable}`}>
      <body className="antialiased">
        <DataLoader />
        {children}
      </body>
    </html>
  );
}