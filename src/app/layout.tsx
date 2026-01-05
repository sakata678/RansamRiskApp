
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Footer } from '@/components/Footer';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'ランサムウェア被害リスク診断',
  description: 'あなたの組織のランサムウェア被害リスクを診断します。',
  icons: {
    icon: '/TopLogo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${inter.variable} h-full`}>
      <body className="font-sans antialiased flex flex-col min-h-full">
        <div className="flex-grow">{children}</div>
        <Toaster />
        <Footer />
      </body>
    </html>
  );
}
