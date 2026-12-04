/**
 * Global constants and configuration.
 * Single source of truth for values used across the app.
 */

export const SITE = {
  name: 'Einsofi',
  description: 'Engineering studio building web platforms, native apps, and applied AI systems.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  api: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000',
} as const;

/** Navigation links — used by Navbar and Footer */
export const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#projects' },
  { label: 'Process', href: '#process' },
  { label: 'Contact', href: '#contact' },
] as const;
