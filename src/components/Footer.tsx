
import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="py-6 mt-auto text-center text-sm text-muted-foreground">
      <div className="flex justify-center items-center gap-4">
        <p>&copy; 2025 ランサムウェア被害リスク診断. All Rights Reserved.</p>
        <Link href="/terms" className="underline hover:text-primary">
          利用規約
        </Link>
      </div>
    </footer>
  );
}
