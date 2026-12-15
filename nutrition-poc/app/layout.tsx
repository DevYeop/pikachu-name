import type { ReactNode } from 'react';
import './globals.css';

export const metadata = { title: 'AI 식단 관리 PoC' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
