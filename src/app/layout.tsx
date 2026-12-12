import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'My Kisah — Markas Ide Gila, Projek & Cerita',
  description:
    'Markas digital pribadi: tempat merakit dinasti baru, catatan plot twist, laboratorium ide nyeleneh, lapak teman, dan quest board.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body
        className={`${jakarta.className} flex min-h-screen flex-col bg-[#FFFDF7] bg-[radial-gradient(#d4d4d8_1px,transparent_1px)] [background-size:20px_20px] text-zinc-900 antialiased selection:bg-amber-300 selection:text-zinc-900`}
      >
        <Navbar />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}