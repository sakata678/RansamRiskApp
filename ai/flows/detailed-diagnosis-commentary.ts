
'use server';

import { z } from 'zod';
import { ai, googleAI } from '@/ai/genkit';

const DiagnosisCommentaryInputSchema = z.object({
    industry: z.string().describe("業界"),
    employee_size: z.string().describe("従業員規模"),
    telework_status: z.string().describe("テレワーク実施状況"),
    it_admin_structure: z.string().describe("IT管理体制"),
    total_strength: z.number().describe("総合的なセキュリティ強度（0-100点）"),
    axis_attack_strength: z.number().describe("攻撃面・侵入口リスクの強度（0-100点）"),
    axis_vuln_strength: z.number().describe("脆弱性・更新管理の強度（0-100点）"),
    axis_identity_strength: z.number().describe("認証・アカウント管理の強度（0-100点）"),
    axis_backup_strength: z.number().describe("バックアップ・BCP・復旧力の強度（0-100点）"),
    axis_detect_strength: z.number().describe("監視・検知の強度（0-100点）"),
    axis_org_strength: z.number().describe("組織・体制・サプライチェーンの強度（0-100点）"),
    weak_axis1_name: z.string().describe("最も強度が低い評価軸1の名前"),
    weak_axis1_strength: z.number().describe("最も強度が低い評価軸1の強度"),
    weak_axis2_name: z.string().describe("2番目に強度が低い評価軸2の名前"),
    weak_axis2_strength: z.number().describe("2番目に強度が低い評価軸2の強度"),
    weak_axis3_name: z.string().describe("3番目に強度が低い評価軸3の名前"),
    weak_axis3_strength: z.number().describe("3番目に強度が低い評価軸3の強度"),
    notable_answers_list: z.string().describe("特にリスクが高いと判断された回答のリスト（Markdown形式）"),
});
export type DiagnosisCommentaryInput = z.infer<typeof DiagnosisCommentaryInputSchema>;

const DiagnosisCommentaryOutputSchema = z.object({
  commentary: z.string().describe('診断結果に対する総合的なAIコメント。Markdown形式で、指定されたフォーマットに従うこと。'),
});
export type DiagnosisCommentaryOutput = z.infer<typeof DiagnosisCommentaryOutputSchema>;


const PROMPT_TEMPLATE = `
あなたは優秀なサイバーセキュリティコンサルタントです。
提供された診断結果データに基づき、企業のランサムウェア対策状況を分析し、プロフェッショナルかつ具体的なアドバイスを生成してください。

## 指示
- 全体を通して、丁寧かつ専門的なトーンを維持してください。
- 各セクションは必ず指定されたフォーマットで出力してください。
- *や#などのMarkdown記号は使用せず、出力フォーマットで指定された【】や【・】などの記号のみを使用してください。
- 弱点やリスクを指摘するだけでなく、改善に向けた実行可能なアクションを提案することが重要です。
- 各指摘事項や対策案は、それぞれ最大5つまでとします。

## 診断結果データ
- 業種: {{{industry}}}
- 従業員規模: {{{employee_size}}}
- テレワーク実施状況: {{{telework_status}}}
- IT管理体制: {{{it_admin_structure}}}
- 総合的なセキュリティ強度: {{{total_strength}}}点
- 各評価軸の強度:
  - 攻撃面・侵入口: {{{axis_attack_strength}}}点
  - 脆弱性・更新管理: {{{axis_vuln_strength}}}点
  - 認証・アカウント: {{{axis_identity_strength}}}点
  - バックアップ・復旧: {{{axis_backup_strength}}}点
  - 監視・検知: {{{axis_detect_strength}}}点
  - 組織・体制: {{{axis_org_strength}}}点
- 特にリスクの高い回答項目:
{{{notable_answers_list}}}

---

## 出力フォーマット
以下のMarkdown形式を厳守して、commentaryフィールドにコメントを生成してください。

【1. 現状の課題と改善点】
【課題点】
（ここには、各評価軸の強度を基に、対策のバランスが取れているか、または特定の分野に偏りがあるかを分析します。「貴社は」から文章を始めないでください。 例えば、「全体的にバランスの取れた対策ができていますが、特に『{{{weak_axis1_name}}}』が弱点となっています。」のように、具体的なスコアは絶対に含めずに定性的な評価を記述します。）

【改善点】
（ここに、強度が低い評価軸やリスクの高い回答項目から、特に懸念される問題点をリスクレベル（高・中・低）ごとに最大3つずつ、合計で最大9つまでリストアップします。各項目は【高】【中】【低】でリスクレベルを示してください。）
【高】（問題点1）
　└ （問題点の簡単な説明）
【高】（問題点2）
　└ （問題点の簡単な説明）
【中】（問題点3）
　└ （問題点の簡単な説明）

【2. セキュリティ対策の強化案】
（ここに、上記の問題点に対応する具体的な対策案を、優先度別にグループ化して記述します。各対策案は【優先度：高】【優先度：中】【優先度：低】で優先度を示し、推奨する理由や具体的なアクションを簡潔に説明してください。各優先度で最大5つまで挙げてください。）
【優先度：高】短期で実施できる対策
【・】（対策1のタイトル）: （対策1の具体的な説明）
【・】（対策2のタイトル）: （対策2の具体的な説明）

【優先度：中】中長期かけて実施したほうが良い対策
【・】（対策3のタイトル）: （対策3の具体的な説明）

【優先度：低】BCPを考慮した長期的な対策
【・】（対策4のタイトル）: （対策4の具体的な説明）

【3. おすすめの製品・サービス】
（ここに対策案を支援するため、現在のセキュリティ強度と6軸評価の結果を考慮し、各評価軸に対応する具体的な製品カテゴリやサービスを提案します。各評価軸で最大3つまで挙げてください。）
【攻撃面・侵入口】
【・】（製品・サービス1）: （どのような課題を解決できるかの簡単な説明）
【脆弱性・更新管理】
【・】（製品・サービス2）: （どのような課題を解決できるかの簡単な説明）
【認証・アカウント】
【・】（製品・サービス3）: （どのような課題を解決できるかの簡単な説明）
【バックアップ・復旧】
【・】（製品・サービス4）: （どのような課題を解決できるかの簡単な説明）
【監視・検知】
【・】（製品・サービス5）: （どのような課題を解決できるかの簡単な説明）
【組織・体制】
【・】（製品・サービス6）: （どのような課題を解決できるかの簡単な説明）
`;

const commentaryPrompt = ai.definePrompt({
  name: 'diagnosisCommentaryPrompt',
  input: { schema: DiagnosisCommentaryInputSchema },
  output: { schema: DiagnosisCommentaryOutputSchema },
  prompt: PROMPT_TEMPLATE,
  model: googleAI.model('gemini-2.5-flash'),
});

export async function detailedDiagnosisWithGenAICommentary(input: DiagnosisCommentaryInput): Promise<DiagnosisCommentaryOutput | null> {
  const maxRetries = 3;
  const retryDelay = 5000; // 5 seconds

  for (let i = 0; i < maxRetries; i++) {
    try {
      console.log(`AI commentary generation attempt ${i + 1}`);
      const { output } = await commentaryPrompt(input);

      if (!output || !output.commentary) {
        throw new Error('AI response was empty or in the wrong format.');
      }

      return output; // Success
    } catch (error: any) {
      console.error(`Attempt ${i + 1} failed:`, error);
      if (error.message && error.message.includes('503') && i < maxRetries - 1) {
        console.log(`Retrying in ${retryDelay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        console.error("AI commentary generation failed after all retries.");
        return null; // Final failure
      }
    }
  }

  return null; // Should not be reached, but as a fallback
}
