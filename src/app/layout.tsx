import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';

// Loads optimized Inter font via Next.js
const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MetricsForge | Multi-Tenant Analytics',
  description: 'Next.js, TypeScript, Tailwind CSS, TanStack Query & Redux Toolkit',
};

// Root HTML layout shared across the app, applying dark mode and Providers
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-zinc-950 text-zinc-100 antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}