export const metadata = { title: 'YT Auto', description: 'YouTube automation' };

export default function RootLayout({ children }) {
  return (
    <html lang="gu">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0, background: '#0f0f12', color: '#eee' }}>
        <main style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>{children}</main>
      </body>
    </html>
  );
}
