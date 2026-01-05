"use client";

import { useDiagnosisStore } from '@/hooks/use-diagnosis-store';
import { DetailedDiagnosisForm } from "@/components/DetailedDiagnosisForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function DetailedDiagnosisTab() {
  const { state, isLoaded } = useDiagnosisStore();

  const handleDetailedSubmitSuccess = () => {
    console.log("Detailed diagnosis complete, redirecting...");
  };

  const initialProfileData = isLoaded ? {
    q1: state?.simpleAnswers?.q1 || '',
    q2: state?.simpleAnswers?.q2 || '',
    q3: state?.simpleAnswers?.q3 || '',
    q4: state?.simpleAnswers?.q4 || '',
  } : null;

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">詳細診断</CardTitle>
        <CardDescription>簡易診断よりも詳細な質問で、リスクを多角的に分析・評価します。</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoaded && initialProfileData ? (
          <DetailedDiagnosisForm 
            initialProfileData={initialProfileData} 
            onSubmitSuccess={handleDetailedSubmitSuccess} 
          />
        ) : (
          <p>読み込み中...</p>
        )}
      </CardContent>
    </Card>
  );
}
