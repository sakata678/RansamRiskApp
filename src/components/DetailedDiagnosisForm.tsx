
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FieldPath } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card } from "./ui/card";
import { Progress } from "@/components/ui/progress";
import { LoadingModal } from "@/components/LoadingModal"; 
import { useToast } from "@/hooks/use-toast";

import { detailedDiagnosisSchema } from "@/lib/schemas";
import { detailedQuestions, simpleQuestions } from "@/lib/questions";
import { useDiagnosisStore } from "@/hooks/use-diagnosis-store";
import { calculateDetailedScores, getRisk } from "@/lib/scoring";
import { detailedDiagnosisWithGenAICommentary } from "@/ai/flows/detailed-diagnosis-commentary";
import type { DetailedDiagnosisAnswers, AxisScores } from "@/lib/types";

type DetailedDiagnosisFormProps = {
  initialProfileData: { q1: string; q2: string; q3: string; q4: string; };
  onSubmitSuccess: () => void;
};

export type QuestionGroup = {
  label: string;
  questions: (keyof typeof detailedQuestions)[];
}

export const questionGroups: QuestionGroup[] = [
  { label: "A. 組織・IT環境詳細", questions: ["d1", "d2", "d3", "d4"] },
  { label: "B. 侵入経路リスク", questions: ["d5", "d6", "d7", "d8", "d9"] },
  { label: "C. 脆弱性・更新管理", questions: ["d10", "d11", "d12", "d13", "d14", "d15"] },
  { label: "D. 認証・アカウント管理", questions: ["d16", "d17", "d18", "d19"] },
  { label: "E. バックアップ・BCP・復旧力", questions: ["d20", "d21", "d22", "d23", "d24"] },
  { label: "F. 監視・検知・ログ", questions: ["d25", "d26", "d27", "d28"] },
  { label: "G. 体制・教育・委託先", questions: ["d29", "d30", "d31", "d32", "d33", "d34"] },
  { label: "H. サプライチェーン・テレワーク", questions: ["d35", "d36"] },
];

const axisLabels: { [key in keyof AxisScores]: string } = {
  attackSurface: "攻撃面・侵入口",
  vulnerability: "脆弱性・更新管理",
  authentication: "認証・アカウント",
  backup: "バックアップ・復旧",
  monitoring: "監視・検知",
  organization: "組織・体制",
};

const notableQuestionKeys: (keyof DetailedDiagnosisAnswers)[] = [
    "d5", "d6", "d7", "d10", "d14", "d16", "d17", "d20", "d21", "d22", "d26", "d30", "d34", "d36"
];

function getLabelForValue(questionKey: keyof typeof simpleQuestions | keyof typeof detailedQuestions, value: string): string {
    const allQuestions = {...simpleQuestions, ...detailedQuestions};
    const question = allQuestions[questionKey as keyof typeof allQuestions];
    if (!question) return value;
    
    const option = question.options.find(opt => opt.value === value || ('id' in opt && opt.id === value));
    return option ? option.label : value;
}


export function DetailedDiagnosisForm({ initialProfileData, onSubmitSuccess }: DetailedDiagnosisFormProps) {
  const router = useRouter();
  const { saveState } = useDiagnosisStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof detailedDiagnosisSchema>>({
    resolver: zodResolver(detailedDiagnosisSchema),
    defaultValues: {
      ...initialProfileData,
      d1: [], d2: [], d3: [], d4: "", d5: [], d6: "", d7: "", d8: [], d9: "",
      d10: "", d11: "", d12: "", d13: "", d14: "", d15: "", d16: [], d17: "",
      d18: "", d19: "", d20: [], d21: "", d22: "", d23: "", d24: "",
      d25: "", d26: "", d27: "", d28: "", d29: "", d30: "", d31: "",
      d32: "", d33: "", d34: "", d35: "", d36: ""
    },
  });
  
  useEffect(() => {
    form.reset({
      ...form.getValues(),
      ...initialProfileData,
    });
  }, [initialProfileData, form]);
  
  const handleNext = async () => {
    const currentGroup = questionGroups[currentStep];
    const fieldsToValidate = currentGroup.questions as FieldPath<z.infer<typeof detailedDiagnosisSchema>>[];
    const isValid = await form.trigger(fieldsToValidate);

    if (isValid) {
      setCurrentStep(prev => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => prev - 1);
  };

  async function onSubmit(data: z.infer<typeof detailedDiagnosisSchema>) {
      setIsSubmitting(true);
      try {
        const detailedScores = calculateDetailedScores(data);
        
        const totalStrength = Object.values(detailedScores).reduce((sum, score) => sum + score, 0) / Object.keys(detailedScores).length;

        const weakAxes = Object.entries(detailedScores)
          .sort(([, a], [, b]) => a - b)
          .slice(0, 3)
          .map(([key, score]) => ({ name: axisLabels[key as keyof AxisScores], score }));
          
        const notableAnswers = notableQuestionKeys.map(key => {
          const answer = data[key];
          const risk = getRisk(key, answer);
          if (risk > 0.5) { 
            const questionText = detailedQuestions[key].text;
            let answerText = '';
            if (Array.isArray(answer)) {
              answerText = answer.map(val => getLabelForValue(key, val)).join(', ');
            } else {
              answerText = getLabelForValue(key, answer as string);
            }
            return `- ${questionText}: ${answerText}`;
          }
          return null;
        }).filter(Boolean).join('\n');

        const aiInput = {
          industry: getLabelForValue('q1', data.q1),
          employee_size: getLabelForValue('q2', data.q2),
          telework_status: getLabelForValue('q4', data.q4),
          it_admin_structure: getLabelForValue('d4', data.d4),
          total_strength: Math.round(totalStrength),
          axis_attack_strength: Math.round(detailedScores.attackSurface),
          axis_vuln_strength: Math.round(detailedScores.vulnerability),
          axis_identity_strength: Math.round(detailedScores.authentication),
          axis_backup_strength: Math.round(detailedScores.backup),
          axis_detect_strength: Math.round(detailedScores.monitoring),
          axis_org_strength: Math.round(detailedScores.organization),
          weak_axis1_name: weakAxes[0]?.name || 'N/A',
          weak_axis1_strength: Math.round(weakAxes[0]?.score || 0),
          weak_axis2_name: weakAxes[1]?.name || 'N/A',
          weak_axis2_strength: Math.round(weakAxes[1]?.score || 0),
          weak_axis3_name: weakAxes[2]?.name || 'N/A',
          weak_axis3_strength: Math.round(weakAxes[2]?.score || 0),
          notable_answers_list: notableAnswers || '特になし',
        };
        
        const aiResponse = await detailedDiagnosisWithGenAICommentary(aiInput);

        if (!aiResponse) {
            toast({
              variant: "destructive",
              title: "エラー",
              description: "現在、AIによるアドバイス機能が混み合っています。時間をおいて再度お試しください。",
            });
            setIsSubmitting(false);
            return;
        }

        saveState({
          detailedAnswers: data,
          detailedScores,
          aiCommentary: aiResponse.commentary,
          type: 'detailed',
          simpleAnswers: {
            q1: data.q1,
            q2: data.q2,
            q3: data.q3,
            q4: data.q4,
            q5: '', q6: '', q7: '', q8: '', q9: '', q10: '',
          }
        });
        onSubmitSuccess();
        router.push('/result?type=detailed');
      } catch (error) {
        console.error("Diagnosis failed:", error);
        toast({
          variant: "destructive",
          title: "エラー",
          description: "診断中に予期せぬエラーが発生しました。時間をおいて再度お試しください。",
        });
      } finally {
        setIsSubmitting(false);
      }
  }

  const progressValue = ((currentStep + 1) / questionGroups.length) * 100;

  const renderNavigation = () => {
    const isLastStep = currentStep === questionGroups.length - 1;

    return (
      <div className="flex justify-between pt-4">
        {currentStep > 0 ? (
          <Button type="button" variant="outline" onClick={handlePrev} className="w-1/3">
            前へ
          </Button>
        ) : <div></div>}
        
        <Button 
          type="button" 
          onClick={handleNext} 
          className={cn("w-1/3", { hidden: isLastStep })}
        >
          次へ
        </Button>

        <Button 
          type="submit" 
          className={cn("w-1/3", { hidden: !isLastStep })}
          disabled={isSubmitting}
        >
          {isSubmitting ? "診断中..." : "診断結果を見る"}
        </Button>
      </div>
    );
  };

  return (
    <>
      <LoadingModal 
        isOpen={isSubmitting} 
        message="AIによるアドバイスを生成中です。最大で1分程度かかることがあります..." 
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="space-y-2">
              <div className="flex justify-between items-center text-sm text-muted-foreground">
                  <span>進捗</span>
                  <span>ステップ {currentStep + 1} / {questionGroups.length}</span>
              </div>
              <Progress value={progressValue} className="h-2" />
          </div>


          {questionGroups.map((group, index) => (
            <div key={group.label} className={currentStep === index ? 'block' : 'hidden'}>
              <Card className="p-6 bg-background">
                <h3 className="text-lg font-semibold text-foreground mb-4">{group.label}</h3>
                <div className="space-y-6">
                  {group.questions.map((key) => {
                    const q = detailedQuestions[key];
                    const isMultiSelect = Array.isArray(form.getValues(key as keyof DetailedDiagnosisAnswers));
                    
                    return (
                      <div key={key} className="border-t pt-4">
                        {isMultiSelect ? (
                          <FormField
                            control={form.control}
                            name={key as 'd1' | 'd2' | 'd3' | 'd5' | 'd8' | 'd16' | 'd20'}
                            render={() => (
                              <FormItem>
                                <div className="mb-4">
                                  <FormLabel className="text-base font-semibold">{`Q${parseInt(key.substring(1))}. ${q.text}`}</FormLabel>
                                  <FormDescription>{q.description}</FormDescription>
                                </div>
                                {q.options.map((option) => (
                                  <FormField
                                    key={option.id}
                                    control={form.control}
                                    name={key as 'd1' | 'd2' | 'd3' | 'd5' | 'd8' | 'd16' | 'd20'}
                                    render={({ field }) => {
                                      const exclusiveOptions: { [key: string]: string } = {
                                        d2: 'ほとんど利用していない',
                                        d3: 'サーバはほとんど利用していない',
                                        d5: 'リモートアクセスは原則利用していない',
                                        d8: '特に対策していない／わからない',
                                        d16: 'ほとんど利用していない',
                                        // d20: '同一サーバ内（オンプレ環境）', // Constraint removed
                                      };
                                      const exclusiveOptionId = exclusiveOptions[key];
                                      const isExclusive = option.id === exclusiveOptionId;
                                      const hasExclusiveSelection = (field.value as string[])?.includes(exclusiveOptionId);
                                      
                                      return (
                                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                        <FormControl>
                                          <Checkbox
                                            checked={(field.value as string[])?.includes(option.id)}
                                            onCheckedChange={(checked) => {
                                              const currentValue = field.value as string[] || [];
                                              if (exclusiveOptionId) {
                                                  if (checked) {
                                                      if (isExclusive) {
                                                          field.onChange([exclusiveOptionId]);
                                                      } else {
                                                          field.onChange([...currentValue.filter(v => v !== exclusiveOptionId), option.id]);
                                                      }
                                                  } else {
                                                      field.onChange(currentValue.filter((value) => value !== option.id));
                                                  }
                                              } else {
                                                  return checked
                                                      ? field.onChange([...currentValue, option.id])
                                                      : field.onChange(currentValue.filter((value) => value !== option.id));
                                              }
                                            }}
                                             disabled={hasExclusiveSelection && !isExclusive}
                                          />
                                        </FormControl>
                                        <FormLabel className={cn("font-normal", hasExclusiveSelection && !isExclusive && "text-muted-foreground")}>{option.label}</FormLabel>
                                      </FormItem>
                                    )}}
                                  />
                                ))}
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        ) : (
                          <FormField
                            control={form.control}
                            name={key as 'd4'}
                            render={({ field }) => (
                              <FormItem className="space-y-3">
                                <div className="mb-4">
                                  <FormLabel className="text-base font-semibold">{`Q${parseInt(key.substring(1))}. ${q.text}`}</FormLabel>
                                  <FormDescription>{q.description}</FormDescription>
                                </div>
                                <FormControl>
                                  <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={field.value as string}
                                    className="flex flex-col space-y-1"
                                  >
                                    {q.options.map((opt) => (
                                      <FormItem key={opt.value} className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                          <RadioGroupItem value={opt.value} />
                                        </FormControl>
                                        <FormLabel className="font-normal">{opt.label}</FormLabel>
                                      </FormItem>
                                    ))}
                                  </RadioGroup>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          ))}
          
          {renderNavigation()}
        </form>
      </Form>
    </>
  );
}
