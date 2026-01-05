
"use client";

import { useRef, useState, useMemo, useEffect } from "react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  PolarGrid,
  PolarAngleAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
  PolarRadiusAxis,
  Label,
  Pie,
  PieChart,
} from "recharts";
import { Bot, Lightbulb, Printer, AlertTriangle, Wrench, Package, Shield, FileText, ChevronRight, CheckCircle, AlertCircle, Info, ShieldCheck, Star, ShieldAlert, UserCheck, DatabaseBackup, Activity, Users } from "lucide-react";
import type { AxisScores, DetailedDiagnosisAnswers } from "@/lib/types";
import { Button } from "./ui/button";
import { detailedQuestions } from "@/lib/questions";
import { questionGroups } from "./DetailedDiagnosisForm";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { PlaceHolderImages } from "@/lib/placeholder-images";


type DetailedResultProps = {
  scores: AxisScores;
  commentary: string;
  answers: DetailedDiagnosisAnswers;
};

const axisLabels: { [key in keyof AxisScores]: string } = {
  attackSurface: "攻撃面・侵入口",
  vulnerability: "脆弱性・更新管理",
  authentication: "認証・アカウント",
  backup: "バックアップ・復旧",
  monitoring: "監視・検知",
  organization: "組織・体制",
};

const axisIcons: { [key: string]: React.ElementType } = {
    "攻撃面・侵入口": Shield,
    "脆弱性・更新管理": ShieldAlert,
    "認証・アカウント": UserCheck,
    "バックアップ・復旧": DatabaseBackup,
    "監視・検知": Activity,
    "組織・体制": Users,
};


const CustomAngleAxisTick = (props: any) => {
  const { x, y, cx, cy, index, payload, textAnchor } = props;

  const vx = x - cx;
  const vy = y - cy;
  const OFFSET_RATE = 0.10;
  let tx = x + vx * OFFSET_RATE;
  let ty = y + vy * OFFSET_RATE;

  if (index === 0) {
    ty -= 8; 
  }
  if (index === 3) { // Move bottom label up significantly to avoid legend overlap
    ty -= 10;
  }

  return (
    <text
      x={tx}
      y={ty}
      textAnchor={textAnchor || "middle"}
      fill="hsl(var(--foreground))"
      fontSize={14}
      className="recharts-polar-angle-axis-tick-value"
    >
      {payload.value}
    </text>
  );
};

const TotalScoreChart = ({ totalScore }: { totalScore: number }) => {
    
    const getRiskLevel = (score: number) => {
        if (score >= 70) return { label: "低", color: "text-sky-500", fillColor: "hsl(var(--chart-1))" };
        if (score >= 40) return { label: "中", color: "text-orange-500", fillColor: "hsl(var(--chart-4))" };
        return { label: "高", color: "text-red-500", fillColor: "hsl(var(--destructive))" };
    };

    const riskLevel = getRiskLevel(totalScore);

    const chartData = [
        { name: 'score', value: totalScore, fill: riskLevel.fillColor },
        { name: 'remaining', value: 100 - totalScore, fill: "hsl(var(--muted))" },
    ];
    
    const chartConfig = {
      score: {
        label: "Score",
        color: riskLevel.fillColor,
      },
    } satisfies ChartConfig;


    return (
        <Card className="flex flex-col h-full shadow-lg print-shadow-none">
             <CardHeader>
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <ShieldCheck className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle>セキュリティリスク</CardTitle>
                </div>
                <CardDescription>所属している組織のセキュリティリスクを表しています。</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center gap-4">
                 <div className="w-full h-[200px]">
                    <ChartContainer
                        config={chartConfig}
                        className="mx-auto aspect-square h-full"
                    >
                        <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={60}
                            strokeWidth={5}
                            startAngle={90}
                            endAngle={450}
                        >
                             <Label
                                content={({ viewBox }) => {
                                if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                                    return (
                                    <>
                                        <text
                                            x={viewBox.cx}
                                            y={viewBox.cy - 10}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            className="fill-foreground text-4xl font-bold"
                                        >
                                            {totalScore.toFixed(0)}
                                        </text>
                                        <text
                                            x={viewBox.cx}
                                            y={viewBox.cy + 15}
                                            textAnchor="middle"
                                            dominantBaseline="middle"
                                            className="fill-muted-foreground text-sm"
                                        >
                                            / 100
                                        </text>
                                    </>
                                    )
                                }
                                }}
                            />
                        </Pie>
                        </PieChart>
                    </ChartContainer>
                </div>
                 <div className="text-center">
                    <p className="text-sm text-muted-foreground">リスクレベル</p>
                    <p className={cn("text-2xl font-bold", riskLevel.color)}>
                        {riskLevel.label}
                    </p>
                </div>
            </CardContent>
            <CardFooter className="text-xs text-muted-foreground border-t p-3">
                <div className="flex items-center justify-center gap-4 w-full">
                    <span><Badge variant="outline" className="text-red-500 border-red-500">高</Badge>: 0-39</span>
                    <span><Badge variant="outline" className="text-orange-500 border-orange-500">中</Badge>: 40-69</span>
                    <span><Badge variant="outline" className="text-sky-500 border-sky-500">低</Badge>: 70-100</span>
                </div>
            </CardFooter>
        </Card>
    )
}

const AnswersSheet = ({ answers, className }: { answers: DetailedDiagnosisAnswers, className?: string }) => {
    
    return (
        <div className={cn("printable-answers-section", className)}>
            <Card className="shadow-lg border print-shadow-none">
                <CardHeader>
                    <div className="flex items-center gap-3">
                         <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                            <FileText className="h-6 w-6 text-primary" />
                         </div>
                        <CardTitle className="text-2xl">回答内容</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {questionGroups.map(group => (
                            <Card key={group.label} className="bg-muted/50 p-0 flex flex-col break-inside-avoid">
                                <CardHeader className="p-4">
                                    <CardTitle className="text-lg">{group.label}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4 p-4 pt-0 flex-grow">
                                    {group.questions.map((key, index) => {
                                        const question = detailedQuestions[key as keyof typeof detailedQuestions];
                                        const answerValue = answers[key as keyof DetailedDiagnosisAnswers];
                                        
                                        let answerLabel = '未回答';
                                        if (Array.isArray(answerValue) && answerValue.length > 0) {
                                            answerLabel = answerValue.map(val => {
                                                const option = question.options.find(opt => 'id' in opt ? opt.id === val : opt.value === val);
                                                return option ? option.label : val;
                                            }).join(', ');
                                        } else if (typeof answerValue === 'string' && answerValue) {
                                             const option = question.options.find(opt => opt.value === answerValue);
                                             answerLabel = option ? option.label : answerValue;
                                        }

                                        return (
                                            <div key={key} className={`text-sm ${index > 0 ? 'border-t pt-4' : ''}`}>
                                                <p className="font-semibold">{`Q${parseInt(key.substring(1))}. ${question.text}`}</p>
                                                <p className="text-muted-foreground mt-1">A: {answerLabel}</p>
                                            </div>
                                        )
                                    })}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

const LevelHighlighter = ({ text }: { text: string | undefined }) => {
    if (!text) {
        return null;
    }
    const regex = /(セキュリティ強度レベル「(?:低|中|高)」)/g;
    const parts = text.split(regex);

    return (
        <>
            {parts.map((part, i) => {
                if (part === "セキュリティ強度レベル「低」") {
                    return <strong key={i} className="text-red-500 font-semibold">{part}</strong>;
                }
                if (part === "セキュリティ強度レベル「中」") {
                    return <strong key={i} className="text-orange-500 font-semibold">{part}</strong>;
                }
                if (part === "セキュリティ強度レベル「高」") {
                    return <strong key={i} className="text-sky-500 font-semibold">{part}</strong>;
                }
                return part;
            })}
        </>
    );
};


const ParsedCommentaryContent = ({
  fullContent,
  sectionType,
}: {
  fullContent: string;
  sectionType: "problem" | "measures" | "recommend";
}) => {
  if (!fullContent) return null;

  const lines = fullContent.split("\n").filter(line => line.trim() !== "");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (sectionType === "problem") {
        if (
            line.startsWith("【高】") ||
            line.startsWith("【中】") ||
            line.startsWith("【低】")
        ) {
            const itemLine = line;
            let icon;
            let titleColor = "";
            if (itemLine.startsWith("【高】")) {
                icon = <AlertCircle className="h-5 w-5 text-red-500" />;
                titleColor = "text-red-600";
            } else if (itemLine.startsWith("【中】")) {
                icon = <AlertTriangle className="h-5 w-5 text-orange-500" />;
                titleColor = "text-orange-600";
            } else {
                icon = <Info className="h-5 w-5 text-yellow-500" />;
                titleColor = "text-yellow-600";
            }

            const itemTitle = itemLine.replace(/【[高|中|低]】\s*/, "");
            const itemDescription =
            lines[i + 1] && lines[i + 1].includes("└")
                ? lines[i + 1].replace(/　*└\s*/, "").trim()
                : "";
            
            elements.push(
                <div key={`problem-item-${i}`} className="flex items-start gap-3">
                <div className={cn("flex-shrink-0 mt-0.5")}>{icon}</div>
                <div>
                    <p className={cn("font-semibold", titleColor)}>
                        <LevelHighlighter text={itemTitle} />
                    </p>
                    <p className="text-sm text-muted-foreground">
                        <LevelHighlighter text={itemDescription} />
                    </p>
                </div>
                </div>
            );

            i += itemDescription ? 2 : 1;
            if (lines[i] && lines[i].trim() === "") i++;
        
        } else {
            i++;
        }
    } else if (sectionType === "measures") {
        const isMeasure = line.match(/^【優先度：(高|中|低)】/);
        
        if (isMeasure) {
            const levelMatch = line.match(/【優先度：(高|中|低)】/);
            const level = levelMatch ? levelMatch[1] : "";
            const title = line.replace(/^【優先度：(高|中|低)】\s*/, '').trim();

            let PriorityIcon;
            if (level === "高") {
                PriorityIcon = <AlertCircle className="h-5 w-5 text-red-500" />;
            } else if (level === "中") {
                PriorityIcon = <AlertTriangle className="h-5 w-5 text-orange-500" />;
            } else if (level === "低") {
                PriorityIcon = <Info className="h-5 w-5 text-sky-500" />;
            }
            
            const subItems: string[] = [];
            let j = i + 1;
            while (j < lines.length && !lines[j].match(/^【優先度：(高|中|低)】/)) {
              const subLine = lines[j].trim();
              if (subLine) subItems.push(subLine);
              j++;
            }

            let cardClassName = "overflow-hidden print-break-inside-avoid";
            if (level === "中") {
                cardClassName = cn(cardClassName, "print-break-before-page");
            } else if (level === "低") {
                 cardClassName = cn(cardClassName, "print-break-before-page");
            }

            elements.push(
            <Card key={`measure-card-${i}`} className={cardClassName}>
                <CardHeader className="p-4 bg-muted/60">
                <div className="flex items-center gap-3">
                    {PriorityIcon && (
                      <TooltipProvider>
                        <UITooltip>
                          <TooltipTrigger>{PriorityIcon}</TooltipTrigger>
                          <TooltipContent>
                            <p>
                              {level === '高' && '優先度：高'}
                              {level === '中' && '優先度：中'}
                              {level === '低' && '優先度：低'}
                            </p>
                          </TooltipContent>
                        </UITooltip>
                      </TooltipProvider>
                    )}
                    <CardTitle className="text-base">{title}</CardTitle>
                </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                {subItems.map((item, idx) => {
                  const itemContent = item.replace(/^【・】\s*/, "");
                  const parts = itemContent.split(/[:：](.*)/s);
                  const boldPart = parts[0];
                  const regularPart = parts[1];

                  return (
                     <div
                        key={`subitem-${i}-${idx}`}
                        className="flex items-start gap-2 text-sm"
                    >
                        <ChevronRight className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
                        <div>
                            <strong className="font-semibold text-foreground"><LevelHighlighter text={boldPart} /></strong>
                            {regularPart && <div className="mt-1 text-muted-foreground"><LevelHighlighter text={regularPart.trim()} /></div>}
                        </div>
                    </div>
                  );
                })}
                </CardContent>
            </Card>
            );
            i = j;
        } else {
            i++;
        }
    } else if (sectionType === "recommend") {
        const isRecommend = line.match(/^【(攻撃面・侵入口|脆弱性・更新管理|認証・アカウント|バックアップ・復旧|監視・検知|組織・体制)】/);

        if (isRecommend) {
            const title = line.replace(/【|】/g, "").trim();
            const Icon = axisIcons[title] || Package;

            const cardIndex = elements.length;
            const cardClassName = cn("overflow-hidden print-break-inside-avoid", {
                "print-break-before-page-if-needed": cardIndex > 0 && cardIndex % 2 === 0,
            });

            const subItems: string[] = [];
            let j = i + 1;
            const nextHeaderRegex = /^【(攻撃面・侵入口|脆弱性・更新管理|認証・アカウント|バックアップ・復旧|監視・検知|組織・体制)】/;
            while (j < lines.length && !lines[j].match(nextHeaderRegex)) {
              const subLine = lines[j].trim();
              if (subLine) subItems.push(subLine);
              j++;
            }

            elements.push(
            <Card key={`rec-card-${i}`} className={cardClassName}>
                <CardHeader className="p-4 bg-muted/60">
                    <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-primary" />
                        <CardTitle className="text-base">{title}</CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                {subItems.map((item, idx) => {
                  const itemContent = item.replace(/^【・】\s*/, "");
                  const parts = itemContent.split(/[:：](.*)/s);
                  const boldPart = parts[0];
                  const regularPart = parts[1];

                  return (
                     <div
                        key={`subitem-rec-${i}-${idx}`}
                        className="text-sm"
                    >
                        <div className="flex items-start">
                           <ChevronRight className="h-4 w-4 mr-1 mt-0.5 text-primary flex-shrink-0" />
                            <div className="flex-grow">
                                <div className="flex items-center">
                                    <strong className="font-semibold text-foreground"><LevelHighlighter text={boldPart} /></strong>
                                </div>
                                {regularPart && <div className="mt-1 text-muted-foreground"><LevelHighlighter text={regularPart.trim()} /></div>}
                            </div>
                        </div>
                    </div>
                  );
                })}
                </CardContent>
            </Card>
            );
            i = j;
        } else {
            i++;
        }
    } else {
      i++;
    }
  }

  return <div className="space-y-4">{elements}</div>;
};



const CommentarySection = ({ sectionKey, title, icon, children, className }: { sectionKey: string, title: string, icon: React.ReactNode, children: React.ReactNode, className?: string }) => (
    <AccordionItem value={sectionKey} className={cn("border-b-0", className)}>
        <AccordionTrigger className="text-lg font-semibold hover:no-underline">
            <div className="flex items-center justify-between w-full">
                 <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        {icon}
                    </div>
                    {title}
                </div>
            </div>
        </AccordionTrigger>
        <AccordionContent className="px-4 py-2 pl-16 accordion-content">
            {children}
        </AccordionContent>
    </AccordionItem>
);

export function DetailedResult({ scores, commentary, answers }: DetailedResultProps) {
    const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0) / Object.keys(scores).length;
    
    const chartData = Object.entries(scores).map(([key, value]) => ({
        subject: axisLabels[key as keyof AxisScores],
        score: value,
        fullMark: 100,
    }));
  
  const reportRef = useRef<HTMLDivElement>(null);
  const allAccordionItems = useMemo(() => ['problem', 'measures', 'recommend', 'fallback'], []);
  const [openAccordions, setOpenAccordions] = useState(['problem']);
  const [isPrinting, setIsPrinting] = useState(false);
  const logoImage = PlaceHolderImages.find(p => p.id === "logo");

  const handlePrint = () => {
    setOpenAccordions(allAccordionItems);
    setIsPrinting(true);
  };
  
  useEffect(() => {
    if (isPrinting) {
      const originalTitle = document.title;
      const date = new Date();
      const formattedDate = `${date.getFullYear()}${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}`;
      document.title = `ランサムウェア被害リスク診断結果_${formattedDate}`;
      
      const printTimeout = setTimeout(() => {
          window.print();
      }, 50);

      const handleAfterPrint = () => {
          document.title = originalTitle;
          setIsPrinting(false);
          setOpenAccordions(['problem']); 
          window.removeEventListener('afterprint', handleAfterPrint);
      };
      
      window.addEventListener('afterprint', handleAfterPrint);

      return () => {
        clearTimeout(printTimeout);
        window.removeEventListener('afterprint', handleAfterPrint);
        if (document.title !== originalTitle) {
          document.title = originalTitle;
        }
      }
    }
  }, [isPrinting, allAccordionItems]);
  
 const parsedCommentary = useMemo(() => {
    const sections: { [key: string]: string } = {
        overall: "",
        problem: "",
        measures: "",
        recommend: "",
        isFallback: false,
    };

    if (!commentary) {
      sections.isFallback = true;
      sections.problem = "AIによるアドバイスの取得に失敗しました。";
      return sections;
    }

    const problemMatch = commentary.match(/【1\.\s*現状の課題と改善点】([\s\S]*?)(?=【2\.\s*セキュリティ対策の強化案】|$)/);
    const measuresMatch = commentary.match(/【2\.\s*セキュリティ対策の強化案】([\s\S]*?)(?=【3\.\s*おすすめの製品・サービス】|$)/);
    const recommendMatch = commentary.match(/【3\.\s*おすすめの製品・サービス】([\s\S]*)/);

    // If matches are not found, it's a fallback message
    if (!problemMatch && !measuresMatch && !recommendMatch) {
      sections.isFallback = true;
      sections.problem = commentary; // The whole commentary is the fallback message
      return sections;
    }

    if (problemMatch) {
      const problemContent = problemMatch[1];
      const overallMatch = problemContent.match(/【課題点】([\s\S]*?)(?=【改善点】|$)/);
      const pointsMatch = problemContent.match(/【改善点】([\s\S]*)/);
      if (overallMatch) sections.overall = overallMatch[1].trim();
      if (pointsMatch) sections.problem = pointsMatch[1].trim();
    }
    
    if (measuresMatch) {
        sections.measures = measuresMatch[1].trim();
    }

    if (recommendMatch) {
        sections.recommend = recommendMatch[1].trim();
    }
    
    return sections;
  }, [commentary]);

  useEffect(() => {
    if (parsedCommentary.isFallback) {
      setOpenAccordions(['problem']);
    } else {
      setOpenAccordions(['problem']);
    }
  }, [parsedCommentary.isFallback]);

  return (
    <div className={cn('space-y-8')}>
      <div className="text-center no-print">
        <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-sky-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] tracking-tight">診断結果（詳細）</h2>
        <p className="text-muted-foreground mt-2 tracking-wide">
          ランサムウェアによる被害リスクを多角的に分析した結果になります。<br />
          今後のセキュリティ対策にご活用ください。
        </p>
      </div>
      
      <div className="text-center no-print">
          <Button onClick={handlePrint} disabled={isPrinting}>
              <Printer className="mr-2 h-4 w-4" />
            {isPrinting ? "印刷準備中..." : "診断結果を印刷"}
          </Button>
      </div>

      <div ref={reportRef} className={cn("printable-content print-root", { "is-printing": isPrinting })}>
        
        <div className="hidden print:block">
            <div className="flex justify-start items-center gap-4">
                {logoImage && (
                    <Image
                        src={logoImage.imageUrl}
                        alt={logoImage.description}
                        width={50}
                        height={50}
                        data-ai-hint={logoImage.imageHint}
                        unoptimized
                    />
                )}
                <div>
                    <h1 className="text-xl font-bold text-gray-700">ランサムウェア被害リスク診断</h1>
                    <h2 className="text-2xl font-semibold">診断結果（詳細レポート）</h2>
                </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
                ランサムウェアによる被害リスクを多角的に分析した結果になります。<br />今後のセキュリティ対策にご活用ください。
            </p>
        </div>
        
        <div className="print-summary-grid space-y-0">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 order-2 lg:order-1">
                    <TotalScoreChart totalScore={totalScore} />
                </div>
                <div className="lg:col-span-2 order-1 lg:order-2">
                    <Card className="shadow-lg print-shadow-none h-full">
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                    <Shield className="h-6 w-6 text-primary" />
                                </div>
                                <CardTitle className="text-2xl">セキュリティ対策の評価</CardTitle>
                            </div>
                            <CardDescription>対策スコアが高いほど、セキュリティが強固であることを表しています。</CardDescription>
                        </CardHeader>
                        <CardContent>
                        <div className="w-full h-[400px] md:h-[500px]">
                            <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                                <defs>
                                <radialGradient id="colorScore">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.5}/>
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                                </radialGradient>
                                </defs>
                                <PolarGrid stroke="hsl(var(--border))" />
                                <PolarAngleAxis 
                                dataKey="subject" 
                                tick={(props) => <CustomAngleAxisTick {...props} />}
                                />
                                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} axisLine={false} tickCount={6} />
                                <Radar
                                name="対策スコア"
                                dataKey="score"
                                stroke="hsl(var(--primary))"
                                fill="url(#colorScore)"
                                fillOpacity={0.6}
                                strokeWidth={2}
                                />
                                <Legend />
                                <Tooltip contentStyle={{
                                    backgroundColor: 'hsl(var(--background))',
                                    borderColor: 'hsl(var(--border))',
                                    borderRadius: 'var(--radius)',
                                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                                }}/>
                            </RadarChart>
                            </ResponsiveContainer>
                        </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
        
        <Card className="shadow-lg mt-8 print-commentary-card">
            <CardHeader>
            <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <Bot className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-2xl">
                    AI診断によるアドバイス（参考情報）
                </CardTitle>
            </div>
            <CardDescription>
                いただいた回答内容をもとに、セキュリティ対策状況をAIで分析した結果になります。<br />正確な評価と対策を講じる際は、専門家による詳細なヒアリングや診断が必要です。
            </CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion 
                    type="multiple" 
                    value={openAccordions}
                    onValueChange={setOpenAccordions}
                    className="w-full print-accordion-force-open"
                >
                  {parsedCommentary.isFallback ? (
                      <AccordionItem value={"problem"} className={cn("border-b-0")}>
                        <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                <AlertTriangle className="text-destructive h-5 w-5" />
                              </div>
                              AIからの通知
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 py-2 pl-16 accordion-content space-y-4">
                           <p className="text-muted-foreground">{parsedCommentary.problem}</p>
                        </AccordionContent>
                      </AccordionItem>
                    ) : (
                      <>
                        {parsedCommentary.problem && (
                        <AccordionItem value={"problem"} className={cn("border-b-0 print-section-problem")}>
                          <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                  <AlertTriangle className="text-destructive h-5 w-5" />
                                </div>
                                1. 現状の課題と改善点
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-4 py-2 pl-16 accordion-content space-y-4">
                            {parsedCommentary.overall && (
                                <Card className="bg-gradient-to-br from-sky-50 to-blue-100 dark:from-sky-950/50 dark:to-blue-950/50 border-sky-200 dark:border-sky-800">
                                    <CardHeader className="p-4">
                                        <CardTitle className="text-base font-semibold text-sky-800 dark:text-sky-200">課題点</CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0 text-sm text-sky-700 dark:text-sky-300">
                                        <LevelHighlighter text={parsedCommentary.overall} />
                                    </CardContent>
                                </Card>
                            )}
                            <div className="print-break-before-page">
                                <Card className="bg-gradient-to-br from-orange-50 to-amber-100 dark:from-orange-950/50 dark:to-amber-950/50 border-orange-200 dark:border-orange-800">
                                  <CardHeader className="p-4">
                                    <CardTitle className="text-base font-semibold text-orange-800 dark:text-orange-200">改善点</CardTitle>
                                  </CardHeader>
                                  <CardContent className="p-4 pt-0 text-sm">
                                    <ParsedCommentaryContent fullContent={parsedCommentary.problem} sectionType="problem"/>
                                  </CardContent>
                                </Card>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                        )}

                        {parsedCommentary.measures && (
                        <CommentarySection 
                            sectionKey="measures" 
                            title="2. セキュリティ対策の強化案" 
                            icon={<Wrench className="text-sky-600 h-5 w-5" />}
                            className="print-section-measures print-break-before-page"
                        >
                            <ParsedCommentaryContent fullContent={parsedCommentary.measures} sectionType="measures" />
                        </CommentarySection>
                        )}
                        {parsedCommentary.recommend && (
                        <CommentarySection 
                            sectionKey="recommend" 
                            title="3. おすすめの製品・サービス" 
                            icon={<Package className="text-green-600 h-5 w-5" />}
                            className="print-section-recommend"
                            >
                            <ParsedCommentaryContent fullContent={parsedCommentary.recommend} sectionType="recommend" />
                        </CommentarySection>
                        )}
                      </>
                    )}
                </Accordion>
            </CardContent>
        </Card>

         <div className="space-y-8">
             <div className="hidden print:block break-before-page">
               {answers && <AnswersSheet answers={answers} />}
            </div>
            <div className="no-print">
               {answers && <AnswersSheet answers={answers} />}
            </div>
        </div>

      </div>
    </div>
  );
}

    