
"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { SimpleResult } from '@/components/SimpleResult';
import { useDiagnosisStore } from '@/hooks/use-diagnosis-store';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const DetailedResult = dynamic(() => 
  import('@/components/DetailedResult').then(mod => mod.DetailedResult),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full max-w-4xl mx-auto space-y-8">
        <Skeleton className="h-12 w-1/2 mx-auto" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    )
  }
);


function ResultContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { state, isLoaded, clearState } = useDiagnosisStore();
  const logoImage = PlaceHolderImages.find(p => p.id === "logo");

  const type = searchParams.get('type');

  const handleRedo = () => {
    clearState();
    router.push('/diagnosis');
  };

  useEffect(() => {
    // Redirect if state is not loaded and type doesn't match
    if (isLoaded && (!state || state.type !== type)) {
      router.replace('/diagnosis');
    }
  }, [isLoaded, state, type, router]);

  if (!isLoaded || !state || !type) {
    return (
      <div className="w-full max-w-4xl mx-auto space-y-8">
        <Skeleton className="h-12 w-1/2 mx-auto" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="flex justify-center items-center gap-4 my-8 no-print">
        {logoImage && (
        <Image
            src={logoImage.imageUrl}
            alt={logoImage.description}
            width={60}
            height={60}
            data-ai-hint={logoImage.imageHint}
            unoptimized
        />
        )}
        <h1 className="text-2xl md:text-3xl font-bold text-gray-700">
        ランサムウェア被害リスク診断
        </h1>
      </div>

      {type === 'simple' && state.simpleScore !== undefined ? (
        <SimpleResult score={state.simpleScore} />
      ) : type === 'detailed' && state.detailedScores && state.aiCommentary && state.detailedAnswers ? (
        <DetailedResult 
          scores={state.detailedScores} 
          commentary={state.aiCommentary}
          answers={state.detailedAnswers}
        />
      ) : (
        <div className="text-center">
            <p>結果の読み込みに失敗しました。</p>
        </div>
      )}

      <div className="text-center mt-12 no-print">
        <Button onClick={handleRedo} variant="outline" size="lg">
          <ArrowLeft className="mr-2 h-5 w-5" />
          もう一度診断する
        </Button>
      </div>
    </div>
  );
}

export default function ResultPage() {
    return (
        <div className="bg-muted/20 min-h-screen">
            <main className="container mx-auto py-8 md:py-12 px-4">
                 <Suspense fallback={
                    <div className="w-full max-w-4xl mx-auto space-y-8">
                      <Skeleton className="h-12 w-1/2 mx-auto" />
                      <Skeleton className="h-64 w-full" />
                      <Skeleton className="h-32 w-full" />
                    </div>
                 }>
                    <ResultContent />
                 </Suspense>
            </main>
        </div>
    )
}
