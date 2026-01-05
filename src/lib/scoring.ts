import type { SimpleDiagnosisAnswers, DetailedDiagnosisAnswers, AxisScores } from './types';

export function calculateSimpleScore(answers: SimpleDiagnosisAnswers): number {
  // 1. 環境リスク（Q1～Q4）：0～30点
  let env_risk = 0;

  // Q1 業種リスク（0～10点）
  switch (answers.q1) {
    case '医療・福祉':
    case '自治体・教育機関':
      env_risk += 10;
      break;
    case '製造業':
    case '情報通信・IT':
      env_risk += 7;
      break;
    case '小売・卸売':
    case 'サービス業（飲食・宿泊・その他）':
      env_risk += 4;
      break;
    case 'その他':
    default:
      env_risk += 0;
      break;
  }

  // Q2 従業員数リスク（0～8点）
  switch (answers.q2) {
    case '301名以上':
      env_risk += 8;
      break;
    case '51〜300名':
      env_risk += 6;
      break;
    case '11〜50名':
      env_risk += 3;
      break;
    case '〜10名':
    default:
      env_risk += 0;
      break;
  }

  // Q3 拠点数リスク（0～6点）
  switch (answers.q3) {
    case '6拠点以上':
      env_risk += 6;
      break;
    case '2〜5拠点':
      env_risk += 3;
      break;
    case '1拠点のみ（本社のみ）':
    default:
      env_risk += 0;
      break;
  }

  // Q4 テレワークリスク（0～6点）
  switch (answers.q4) {
    case 'ほぼ全社的に実施':
      env_risk += 6;
      break;
    case '一部の部署・職種のみ実施':
      env_risk += 3;
      break;
    case 'ほとんど実施していない':
    default:
      env_risk += 0;
      break;
  }

  // 2. 対策ギャップ（Q5～Q10）：0～70点
  let control_risk = 0;

  // Q5 バックアップリスク（0～20点）
  switch (answers.q5) {
    case 'いいえ':
      control_risk += 20;
      break;
    case 'わからない':
      control_risk += 10;
      break;
    case 'はい':
    default:
      control_risk += 0;
      break;
  }
  
  // Q6 リモートアクセスリスク（0～15点）
  switch (answers.q6) {
    case 'いいえ':
      control_risk += 15;
      break;
    case 'わからない':
      control_risk += 8;
      break;
    case 'はい':
    default:
      control_risk += 0;
      break;
  }
  
  // Q7 多要素認証（MFA）リスク（0～15点）
  switch (answers.q7) {
    case '利用していない／わからない':
      control_risk += 15;
      break;
    case '一部のみ利用':
      control_risk += 8;
      break;
    case 'はい（主要なサービスはすべて利用）':
    default:
      control_risk += 0;
      break;
  }

  // Q8 更新・パッチ運用リスク（0～10点）
  switch (answers.q8) {
    case 'いいえ':
      control_risk += 10;
      break;
    case 'わからない':
      control_risk += 5;
      break;
    case 'はい':
    default:
      control_risk += 0;
      break;
  }

  // Q9 セキュリティ教育リスク（0～5点）
  switch (answers.q9) {
    case 'いいえ':
      control_risk += 5;
      break;
    case 'わからない':
      control_risk += 3;
      break;
    case 'はい':
    default:
      control_risk += 0;
      break;
  }

  // Q10 監視・検知リスク（0～5点）
  switch (answers.q10) {
    case 'いいえ':
      control_risk += 5;
      break;
    case 'わからない':
      control_risk += 3;
      break;
    case 'はい':
    default:
      control_risk += 0;
      break;
  }
  
  let total_risk = env_risk + control_risk;
  if (total_risk > 100) {
    total_risk = 100;
  }

  return total_risk;
}

// Helper to calculate strength score from risk score
function calculateStrength(risk: number, maxRisk: number): number {
    if (maxRisk === 0) return 100;
    const dangerScore = (risk / maxRisk) * 100;
    const strengthScore = 100 - dangerScore;
    return Math.round(Math.max(0, Math.min(100, strengthScore)));
}


// Maps answers to a risk level (0.0 = best, 0.5 = medium, 1.0 = worst)
type RiskMapping = { [key: string]: number | { [key: string]: number } };

const riskLevels: RiskMapping = {
    d1: { '生産設備・制御システム（製造ラインなど）': 1.0, '電子カルテ・医療情報システム': 1.0, '基幹業務システム（販売管理、在庫管理など）': 0.5, default: 0.2 },
    d2: { default: 0.5 }, // Any use is a slightly larger attack surface
    d3: { '自社オフィス内（オンプレミス）': 0.5, 'データセンターなど外部施設': 0.3, 'クラウド（IaaS／PaaS 等）': 0.3, 'サーバはほとんど利用していない': 0.0 }, // Multi-select, will sum up
    d4: { '特に決まった担当者はいない': 1.0, '他業務と兼任の担当者がいる': 0.8, '外部ベンダーにほぼ任せている': 0.4, '社内に専任のIT／セキュリティ担当がいる': 0.0 },
    d5: { 'リモートデスクトップ（RDP）を直接インターネットに公開': 1.0, 'VPN機器（IPsec／SSL-VPNなど）': 0.5, 'リモートアクセスは原則利用していない': 0.0, 'クラウドVDI／ゼロトラスト型サービス': 0.0 },
    d6: { 'ほとんど更新していない／わからない': 1.0, '年1〜2回程度まとめて実施': 0.5, 'ベンダーから重要な脆弱性情報が出たら、1か月以内を目安に適用している': 0.0 },
    d7: { 'ある（特に制限せず公開している／把握していない）': 1.0, 'VPN経由など、限定されたネットワークからのみ接続可能': 0.5, 'ない': 0.0 },
    d8: { '特に対策していない／わからない': 1.0, default: 0.3 }, // any other selection is better
    d9: { '特に行っていない／わからない': 1.0, '一部の端末のみ適用': 0.5, 'ある（ほとんどの端末に適用）': 0.0 },
    d10: { 'ほとんど更新していない／わからない': 1.0, '年1回程度／不定期': 0.8, '数か月に1回まとめて実施': 0.5, '毎月・定例的に実施（1か月以内）': 0.0 },
    d11: { 'ほとんど更新していない／わからない': 1.0, '年1〜2回程度まとめて行う': 0.5, 'ベンダーの案内に従い、重要な更新は速やかに適用している': 0.0 },
    d12: { '特に決まった方法はない／わからない': 1.0, 'ベンダー任せで特にチェックしていない': 0.5, '担当者が定期的に確認し、対応を検討している': 0.0 },
    d13: { '実施していない／わからない': 1.0, '不定期にスポットで実施したことがある': 0.5, '年1回以上実施している': 0.0 },
    d14: { '把握できていない': 1.0, '半分以上存在する': 1.0, '一部存在する（1割～3割程度）': 0.5, 'ほとんどない（1割未満）': 0.0 },
    d15: { '特に決まった運用はない／わからない': 1.0, '通常の月次更新に含めている': 0.8, '1〜2週間以内を目安にしている': 0.5, '24〜72時間以内を目標に適用している': 0.0 },
    d16: { 'ほとんど利用していない': 1.0, '管理者用アカウント（サーバ管理等）': 0.2, default: 0.5 }, // complex logic needed
    d17: { '多くのユーザーが管理者権限アカウントでログインしている／わからない': 1.0, '一部のユーザーは日常的に管理者権限アカウントを使用している': 0.5, '日常業務は一般ユーザーで、管理作業のみ管理者アカウントを使用している': 0.0 },
    d18: { '特に行っていない／わからない': 1.0, '必要に応じて都度対応している': 0.5, '年1回以上、計画的に行っている': 0.0 },
    d19: { '簡単なパスワードの使い回しが多い／わからない': 1.0, 'Excelや紙で管理しているが、ある程度複雑なパスワードにしている': 0.5, 'パスワード管理ツールなどを用い、長く複雑なパスワードを個別に設定している': 0.0 },
    d20: { 
        '同一サーバ内（オンプレ環境）': 1.0, 
        '別サーバ内（オンプレ環境）': 0.25, 
        'NAS': 0.25,
        'クラウドバックアップ（世代管理あり）': 0.2, 
        'オフラインバックアップ（外付けディスク／テープなど）': 0.0 
    },
    d21: { '本番環境とほぼ同じ権限・経路でアクセスできる／わからない': 1.0, '一部は分離しているが、不十分な部分もある': 0.5, 'バックアップ専用アカウント・ネットワークなどで分離している': 0.0 },
    d22: { '実施していない／わからない': 1.0, '過去に1〜2回実施したことがある': 0.5, '年1回以上定期的に実施している': 0.0 },
    d23: { '特に定めていない／わからない': 1.0, 'ざっくりした目安はあるが、文書化していない': 0.5, '重要システムごとに定めている': 0.0 },
    d24: { 'どちらもしていない／わからない': 1.0, '暗号化のみ': 0.5, '整合性チェックのみ': 0.5, '暗号化＋整合性チェックあり': 0.0 },
    d25: { 'ほとんどログを収集していない／場所がわからない': 1.0, '一部の機器だけログを保存している': 0.5, '専用のログ管理システム／SIEMを利用している': 0.0 },
    d26: { '利用していない／わからない': 1.0, '一部のみ導入': 0.5, '利用している（多くの端末・サーバに導入）': 0.0 },
    d27: { '導入していない／わからない': 1.0, '一部の機器のみ設定あり': 0.8, '外部ベンダーのサービスを部分利用': 0.5, 'SOC/IDS/IPSなどで常時監視': 0.0 },
    d28: { '特に決まっていない／わからない': 1.0, 'なんとなく役割は決まっているが、文書化されていない': 0.5, '文書化されており、担当者に周知している': 0.0 },
    d29: { '文書化されていない／わからない': 1.0, '文書はあるが、ほとんど更新・周知されていない': 0.5, '文書化され、従業員に周知している': 0.0 },
    d30: { '実施していない／わからない': 1.0, '数年に1回程度／一部の人のみ実施': 0.5, '年1回以上、ランサムウェアや標的型メールを含めて実施': 0.0 },
    d31: { '特に定めていない／わからない／委託していない': 1.0, '口頭ベース・メールでなんとなく決まっている': 0.5, '契約・SLAに明記している': 0.0 },
    d32: { '特に収集・共有していない': 1.0, '担当者が個人的に確認する程度': 0.5, '情報収集はしているが共有していない': 0.5, '定期的な収集と社内共有あり': 0.0 },
    d33: { '特に決まった体制はない': 1.0, '体制はないが、担当者がその都度対応': 0.8, '兼任メンバーでCSIRT機能を持っている': 0.4, '専任メンバーのCSIRTがある': 0.0 },
    d34: { '決まっていない／わからない': 1.0, '口頭レベルで決まっている': 0.8, '文書化しているが訓練はしていない': 0.5, '文書化＋年1回以上の訓練あり': 0.0 },
    d35: { 'わからない': 1.0, '特に要求されていない': 1.0, '要求はあるが形式的': 0.5, '要求があり、定期的な確認がある': 0.0 },
    d36: { 'テレワークはしていない': 0.0, '特にルールはない': 1.0, '注意喚起のみ': 0.5, '会社支給端末＋安全な設定ガイドを従業員へ周知': 0.0 },
};

export function getRisk(key: string, answer: string | string[]): number {
    const mapping = riskLevels[key];
    if (!mapping) return 0;

    if (Array.isArray(answer)) {
        if (typeof mapping === 'object') {
             // Handle complex multi-select logic
            if (key === 'd16') { // d16: Multi-factor authentication
                if (answer.includes('ほとんど利用していない')) return 1.0;
                // The more services are covered, the lower the risk. 4 is full coverage.
                return 1.0 - (answer.length / 4); 
            }
            // For other multi-select, sum up risks of selected items
            return answer.reduce((acc, val) => {
                const itemRisk = (mapping as any)[val] ?? ((mapping as any).default ?? 0);
                return acc + itemRisk;
            }, 0);
        }
    } else if (typeof answer === 'string' && typeof mapping === 'object') {
        return (mapping as any)[answer] ?? ((mapping as any).default ?? 0);
    }
    return 0;
}

const weights: { [key: string]: number } = {
    // Axis 1: Attack Surface
    d1: 2, d2: 1, d3: 2, d5: 3, d6: 3, d7: 3, d8: 2, d9: 2, d36: 3,
    // Axis 2: Vulnerability Management
    d10: 3, d11: 3, d12: 2, d13: 2, d14: 3, d15: 3,
    // Axis 3: Authentication
    d16: 3, d17: 2, d18: 2, d19: 2,
    // Axis 4: Backup & Recovery
    d20: 3, d21: 3, d22: 3, d23: 2, d24: 2,
    // Axis 5: Monitoring & Detection
    d25: 3, d26: 2, d27: 2, d28: 3,
    // Axis 6: Organization & Governance
    d4: 3, d29: 3, d30: 3, d31: 2, d32: 2, d33: 3, d34: 3, d35: 2
};

const axisMapping: { [key in keyof AxisScores]: string[] } = {
    attackSurface: ['d1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'd9', 'd36'],
    vulnerability: ['d10', 'd11', 'd12', 'd13', 'd14', 'd15'],
    authentication: ['d16', 'd17', 'd18', 'd19'],
    backup: ['d20', 'd21', 'd22', 'd23', 'd24'],
    monitoring: ['d25', 'd26', 'd27', 'd28'],
    organization: ['d4', 'd29', 'd30', 'd31', 'd32', 'd33', 'd34', 'd35']
};

export function calculateDetailedScores(answers: DetailedDiagnosisAnswers): AxisScores {
    const axisRawScores: { [key: string]: number } = {};
    const axisMaxScores: { [key: string]: number } = {};

    for (const axis in axisMapping) {
        const questions = (axisMapping as any)[axis as keyof AxisScores];
        let rawScore = 0;
        let maxScore = 0;

        for (const qKey of questions) {
            const weight = (weights as any)[qKey];
            const answer = (answers as any)[qKey];
            let riskLevel = getRisk(qKey, answer);
            
            // For d3 and d20, risk is additive, so cap at 1.0
            if (qKey === 'd3' || qKey === 'd20') {
                riskLevel = Math.min(1.0, riskLevel);
            }

            rawScore += weight * riskLevel;
            maxScore += weight; // Max risk is weight * 1.0
        }
        axisRawScores[axis] = rawScore;
        axisMaxScores[axis] = maxScore;
    }
    
    return {
        attackSurface: calculateStrength(axisRawScores.attackSurface, axisMaxScores.attackSurface),
        vulnerability: calculateStrength(axisRawScores.vulnerability, axisMaxScores.vulnerability),
        authentication: calculateStrength(axisRawScores.authentication, axisMaxScores.authentication),
        backup: calculateStrength(axisRawScores.backup, axisMaxScores.backup),
        monitoring: calculateStrength(axisRawScores.monitoring, axisMaxScores.monitoring),
        organization: calculateStrength(axisRawScores.organization, axisMaxScores.organization),
    };
}
