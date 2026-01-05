
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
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

import { simpleDiagnosisSchema } from "@/lib/schemas";
import { simpleQuestions } from "@/lib/questions";
import { useDiagnosisStore } from "@/hooks/use-diagnosis-store";
import { calculateSimpleScore } from "@/lib/scoring";
import type { SimpleDiagnosisAnswers } from "@/lib/types";

type SimpleDiagnosisFormProps = {
  onSubmitSuccess: (data: SimpleDiagnosisAnswers) => void;
};

export function SimpleDiagnosisForm({ onSubmitSuccess }: SimpleDiagnosisFormProps) {
  const router = useRouter();
  const { saveState } = useDiagnosisStore();

  const form = useForm<z.infer<typeof simpleDiagnosisSchema>>({
    resolver: zodResolver(simpleDiagnosisSchema),
    defaultValues: {
      q1: "", q2: "", q3: "", q4: "", q5: "", q6: "", q7: "", q8: "", q9: "", q10: ""
    },
  });

  function onSubmit(data: z.infer<typeof simpleDiagnosisSchema>) {
    const score = calculateSimpleScore(data);
    saveState({
      simpleAnswers: data,
      simpleScore: score,
      type: 'simple'
    });
    onSubmitSuccess(data);
    router.push('/result?type=simple');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="p-6 space-y-4 bg-background">
          <h3 className="text-lg font-semibold text-foreground">組織プロフィール</h3>
          <p className="text-sm text-muted-foreground">まず、あなたの組織について教えてください。</p>
          {Object.entries(simpleQuestions).slice(0, 4).map(([key, q]) => (
            <FormField
              key={key}
              control={form.control}
              name={key as keyof SimpleDiagnosisAnswers}
              render={({ field }) => (
                <FormItem className="space-y-3 border-t pt-4">
                  <FormLabel className="font-semibold">{`Q${key.substring(1)}. ${q.text}`}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      {q.options.map((opt) => (
                        <FormItem key={opt.id} className="flex items-center space-x-3 space-y-0">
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
          ))}
        </Card>
        
        <Card className="p-6 space-y-4 bg-background">
          <h3 className="text-lg font-semibold text-foreground">セキュリティ対策</h3>
          <p className="text-sm text-muted-foreground">次に、セキュリティ対策の状況について回答してください。</p>
           {Object.entries(simpleQuestions).slice(4).map(([key, q]) => (
            <FormField
              key={key}
              control={form.control}
              name={key as keyof SimpleDiagnosisAnswers}
              render={({ field }) => (
                <FormItem className="space-y-3 border-t pt-4">
                  <FormLabel className="font-semibold">{`Q${key.substring(1)}. ${q.text}`}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      {q.options.map((opt) => (
                        <FormItem key={opt.id} className="flex items-center space-x-3 space-y-0">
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
          ))}
        </Card>

        <div className="flex justify-center pt-4">
          <Button type="submit" size="lg" className="w-full max-w-sm text-lg py-6">
            {form.formState.isSubmitting ? "診断中..." : "診断結果を見る"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
