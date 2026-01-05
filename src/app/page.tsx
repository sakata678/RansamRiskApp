import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const logoImage = PlaceHolderImages.find(p => p.id === "logo");

  return (
    <main className="flex flex-col items-center justify-between min-h-screen bg-background p-8 text-center">
      <div className="flex-grow flex flex-col items-center justify-center">
        {logoImage && (
            <Image
                src={logoImage.imageUrl}
                alt={logoImage.description}
                width={225}
                height={225}
                className="mb-6"
                data-ai-hint={logoImage.imageHint}
                unoptimized
            />
        )}
        <h1 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-sky-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] mb-4 tracking-tight">
          ランサムウェア被害リスク診断
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl tracking-wide">
          あなたの組織のランサムウェア被害リスクを診断します。
          <br />
          いくつかの質問に答えて、セキュリティ対策の現状を把握しましょう。
        </p>
      </div>
      <div className="w-full max-w-md">
        <Button asChild size="lg" className="w-full text-lg py-7 rounded-full shadow-lg hover:shadow-primary/30 transition-shadow">
          <Link href="/diagnosis">診断をはじめる</Link>
        </Button>
      </div>
    </main>
  );
}
