import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Core Banking Sécurisé",
  description: "Système bancaire moderne et sécurisé",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        {children}
        <footer style={{
          textAlign: 'center',
          padding: '2rem',
          color: 'var(--text-secondary)',
          fontSize: '0.875rem',
          borderTop: '1px solid var(--border-color)',
          marginTop: 'auto',
          background: 'var(--bg-base)'
        }}>
          <p>© {new Date().getFullYear()} Core Banking Sécurisé - Tous droits réservés.</p>
          <p style={{ marginTop: '0.5rem', opacity: 0.7 }}>Propulsé par Microservices & Next.js</p>
        </footer>
      </body>
    </html>
  );
}
