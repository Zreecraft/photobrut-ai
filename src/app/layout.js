import './globals.css';

export const metadata = {
  title: 'PHOTOBRUT AI',
  description: 'Enterprise AI Photo Booth',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}