import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Compare STDF Batches | Oolong',
  description: 'Compare two folders of STDF files. See yield deltas, bin shifts, and parametric changes. 100% client-side.',
  alternates: { canonical: 'https://oolong.xyz/compare' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
