import { z } from 'zod';
import { simpleDiagnosisSchema, detailedDiagnosisSchema } from './schemas';

export type SimpleDiagnosisAnswers = z.infer<typeof simpleDiagnosisSchema>;
export type DetailedDiagnosisAnswers = z.infer<typeof detailedDiagnosisSchema>;

export type AxisScores = {
  attackSurface: number;
  vulnerability: number;
  authentication: number;
  backup: number;
  monitoring: number;
  organization: number;
};

export type DiagnosisState = {
  simpleAnswers?: SimpleDiagnosisAnswers;
  detailedAnswers?: DetailedDiagnosisAnswers;
  simpleScore?: number;
  detailedScores?: AxisScores;
  aiCommentary?: string;
  type?: 'simple' | 'detailed';
};
