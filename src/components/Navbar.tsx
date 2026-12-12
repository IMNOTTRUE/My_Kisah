'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, Lock, Crown } from 'lucide-react';

const navItems = [
  {
    label: 'Beranda',
    href: '/',
    activeClass: 'bg-zinc-900 text-white',
  },
  {
    label: 'Cerita & Mukjizat',
    href: '/cerita',
    activeClass: 'bg-amber-300 text-zinc-900',
  },
  {
    label: 'Projek',
    href: '/projek',
    activeClass: 'bg-sky-300 text-zinc-900',
  },
  {
    label: 'Kumpulan Ide',
    href: '/ide',
    activeClass: 'bg-violet-300 text-zinc-900',
  },
  {
    label: 'Saling Bantu',
    href: '/saling-bantu',
    activeClass: 'bg-emerald-300 text-zinc-900',
  },
  {
    label: 'Quest Board',
    href: '/quest-board',
    activeClass: 'bg-rose-400 text-white',
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-zinc-900 bg-[#FFFDF7]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        {/* Logo Brand */}
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="group inline-flex items-center gap-2 text-lg font-black tracking-tight text-zinc-900"
        >
          <span className="inline-flex h-8 w-8 -rotate-3 items-center justify-center rounded-xl border-2 border-zinc-900 bg-amber-300 shadow-[2px_2px_0px_0px_#18181b] transition-transform group-hover:rotate-3">
            <Crown className="h-4 w-4 text-zinc-900" />
          </span>
          <span>
            My Kisah<span className="text-blue-600">.</span>
          </span>
        </Link>

        {/* Menu Desktop */}
        <nav className="hidden items-center gap-1.5 md:flex lg:gap-2">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl border-2 px-2.5 py-1.5 text-xs font-bold transition-all duration-150 lg:px-3 lg:text-sm ${
                  isActive
                    ? `border-zinc-900 shadow-[2px_2px_0px_0px_#18181b] ${item.activeClass}`
                    : 'border-transparent text-zinc-700 hover:border-zinc-900 hover:bg-white hover:text-zinc-900 hover:shadow-[2px_2px_0px_0px_#18181b]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/admin"
            title="Pintu Rahasia Admin (Dilarang Kepo)"
            className={`ml-1 rounded-xl border-2 border-zinc-900 p-2 transition-all duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_#18181b] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none ${
              pathname.startsWith('/admin')
                ? 'bg-amber-300 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b]'
                : 'bg-white text-zinc-800 shadow-[2px_2px_0px_0px_#18181b] hover:bg-amber-200'
            }`}
          >
            <Lock className="h-4 w-4" />
          </Link>
        </nav>

        {/* Tombol Menu Mobile */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-xl border-2 border-zinc-900 bg-white p-2 text-zinc-900 shadow-[2px_2px_0px_0px_#18181b] transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none md:hidden"
          aria-label="Toggle Menu"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Dropdown Menu Mobile */}
      {isOpen && (
        <nav className="border-t-2 border-zinc-900 bg-[#FFFDF7] px-4 py-4 md:hidden">
          <div className="flex flex-col space-y-2.5">
            {navItems.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-xl border-2 px-3.5 py-2.5 text-sm font-bold transition-all ${
                    isActive
                      ? `border-zinc-900 shadow-[3px_3px_0px_0px_#18181b] ${item.activeClass}`
                      : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <Link
              href="/admin"
              onClick={() => setIsOpen(false)}
              className="mt-1 flex items-center justify-center gap-2 rounded-xl border-2 border-zinc-900 bg-amber-200 px-3.5 py-2.5 text-sm font-extrabold text-zinc-900 shadow-[3px_3px_0px_0px_#18181b]"
            >
              <Lock className="h-4 w-4" /> Pintu Rahasia Admin
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}