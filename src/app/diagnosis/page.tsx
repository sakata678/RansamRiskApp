
"use client";

import { useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SimpleDiagnosisForm } from "@/components/SimpleDiagnosisForm";
import type { SimpleDiagnosisAnswers } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const DetailedDiagnosisTab = dynamic(
  () => import('@/components/DetailedDiagnosisTab').then(mod => mod.DetailedDiagnosisTab),
  {
    suspense: true,
    loading: () => (
      <Card>
        <CardHeader>
          <CardTitle>詳細</CardTitle>
          <CardDescription>簡易診断よりも詳細な質問で、リスクを多角的に分析・評価します。</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-1/3" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    ),
  }
);


export default function DiagnosisPage() {
  const [activeTab, setActiveTab] = useState('simple');
  const logoImage = PlaceHolderImages.find(p => p.id === "logo");

  const handleSimpleSubmitSuccess = (data: SimpleDiagnosisAnswers) => {
    // This is a placeholder as the form itself will handle submission and redirection
    // but it allows us to potentially switch tabs or show a message.
    console.log("Simple diagnosis complete, redirecting...");
  };

  return (
    <div className="bg-muted/20 min-h-screen">
      <main className="container mx-auto py-8 md:py-12 px-4">
        <div className="flex justify-center items-center gap-4 my-8">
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

        <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-sky-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] tracking-tight">セキュリティ対策チェック</h2>
            <p className="text-muted-foreground mt-2 tracking-wide">現在のセキュリティ対策状況をもとに、ランサムウェアの被害リスクを可視化します。<br />詳細診断では、AIによるアドバイスを受けることができます。</p>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="simple">簡易</TabsTrigger>
            <TabsTrigger value="detailed">詳細</TabsTrigger>
          </TabsList>
          
          <TabsContent value="simple" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>簡易診断</CardTitle>
                <CardDescription>簡単な質問で簡易的にリスクを評価します。</CardDescription>
              </CardHeader>
              <CardContent>
                <SimpleDiagnosisForm onSubmitSuccess={handleSimpleSubmitSuccess} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="mt-6">
            <Suspense fallback={
               <Card>
                <CardHeader>
                  <CardTitle>詳細</CardTitle>
                  <CardDescription>簡易診断よりも詳細な質問で、リスクを多角的に分析・評価します。</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Skeleton className="h-10 w-1/3" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            }>
              <DetailedDiagnosisTab />
            </Suspense>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
