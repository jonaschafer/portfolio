import './globals.css';

export const metadata = {
  title: 'Sunday dad gym',
  description: 'RSVP for Sunday morning dad gym',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#111827' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body><main className="wrap">{children}</main></body>
    </html>
  );
}
