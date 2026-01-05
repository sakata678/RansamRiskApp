
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Bot } from "lucide-react";

type SimpleResultProps = {
  score: number;
};

export function SimpleResult({ score }: SimpleResultProps) {
  const getRiskLevel = (s: number) => {
    if (s <= 19) return { 
      level: "レベル1：比較的低い", 
      textColor: "text-sky-600",
      progressColor: "bg-sky-500",
      description: "基本対策はほぼできていますが、ゼロリスクではありません。定期的な見直しを推奨します。" 
    };
    if (s <= 39) return { 
      level: "レベル2：やや高い", 
      textColor: "text-green-600",
      progressColor: "bg-green-500",
      description: "いくつかの重要対策に抜け漏れがあります。早期に補強したい状態です。"
    };
    if (s <= 59) return {
      level: "レベル3：中程度",
      textColor: "text-yellow-600",
      progressColor: "bg-yellow-500",
      description: "攻撃を受けた場合、業務への影響が大きくなる可能性があります。バックアップ・リモート・更新の強化を検討してください。"
    };
    if (s <= 79) return {
      level: "レベル4：高い",
      textColor: "text-orange-600",
      progressColor: "bg-orange-500",
      description: "主要な対策が十分ではなく、ランサムウェアに狙われた場合の被害が深刻になるリスクが高い状態です。"
    };
    return {
      level: "レベル5：極めて高い",
      textColor: "text-red-600",
      progressColor: "bg-red-500",
      description: "複数の重要対策が未実施で、現在の環境は攻撃者から見て非常に魅力的な標的です。早急な対策が必要です。"
    };
  };

  const { level, textColor, progressColor, description } = getRiskLevel(score);

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-sky-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] tracking-tight">診断結果（簡易）</h1>
        <p className="text-muted-foreground mt-2 tracking-wide">ランサムウェア被害リスク評価</p>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-6">
        <div className="text-center">
          <p className="text-muted-foreground">危険度</p>
          <p className={`text-8xl font-bold ${textColor}`}>{score}<span className="text-4xl text-muted-foreground">%</span></p>
        </div>
        <div className="w-full px-4">
           <Progress value={score} className="h-4" indicatorClassName={progressColor} />
        </div>
        <div className="text-center">
          <p className="text-muted-foreground">リスクレベル</p>
          <p className={`text-3xl font-semibold ${textColor}`}>{level}</p>
        </div>
        
        <Alert className="bg-sky-50 border-sky-200 border-l-4 border-l-sky-500 rounded-r-lg">
          <Bot className="h-5 w-5 text-sky-600" />
          <AlertTitle className="text-sky-800 font-semibold">評価コメント</AlertTitle>
          <AlertDescription className="text-sky-700">
            {description}
          </AlertDescription>
        </Alert>

      </CardContent>
       <CardFooter className="flex-col items-center text-center text-xs text-muted-foreground pt-4 border-t">
            <p>この危険度は一般的なリスク傾向を示すものです。</p>
            <p>より正確な評価と具体的な対策を知るには、詳細診断をお勧めします。</p>
        </CardFooter>
    </Card>
  );
}
