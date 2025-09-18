export const metadata = { title: "Pokémon Search" };
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial', padding: 24, maxWidth: 920, margin: '0 auto' }}>
        {children}
      </body>
    </html>
  );
}
