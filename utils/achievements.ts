/**
 * Achievement System
 *
 * Tracks user milestones and provides badges
 */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  unlockedAt?: Date;
}

export interface AchievementCheck {
  achievement: Achievement;
  justUnlocked: boolean;
}

// Achievement definitions
export const ACHIEVEMENTS = {
  FIRST_ANALYSIS: {
    id: 'first_analysis',
    title: '初めての分析',
    description: '初めてテキストを分析しました',
    emoji: '🎯',
  },
  PERFECT_SCORE: {
    id: 'perfect_score',
    title: 'パーフェクト！',
    description: 'スコア90以上を達成',
    emoji: '💯',
  },
  SHORT_AND_SWEET: {
    id: 'short_and_sweet',
    title: 'コンパクト',
    description: '3分以内の読了時間',
    emoji: '⚡',
  },
  LONG_FORM: {
    id: 'long_form',
    title: '長文マスター',
    description: '10分以上の記事を分析',
    emoji: '📚',
  },
  KANJI_MASTER: {
    id: 'kanji_master',
    title: '漢字バランス職人',
    description: '理想的な漢字比率を達成',
    emoji: '⚖️',
  },
  SENTENCE_PRO: {
    id: 'sentence_pro',
    title: '文章構成のプロ',
    description: '完璧な文の長さバランス',
    emoji: '✍️',
  },
  FREQUENT_USER: {
    id: 'frequent_user',
    title: '常連さん',
    description: '10回以上分析しました',
    emoji: '🔥',
  },
  EXPERT: {
    id: 'expert',
    title: 'エキスパート',
    description: '50回以上分析しました',
    emoji: '🏆',
  },
};

/**
 * Check if any achievements should be unlocked
 */
export function checkAchievements(
  analysisCount: number,
  score: number,
  readingTimeMinutes: number,
  kanjiRatio: number,
  sentenceLengthScore: number,
  unlockedAchievements: Set<string>
): AchievementCheck[] {
  const newAchievements: AchievementCheck[] = [];

  // Helper to add achievement if not already unlocked
  const addIfNew = (achievementDef: any) => {
    if (!unlockedAchievements.has(achievementDef.id)) {
      newAchievements.push({
        achievement: {
          ...achievementDef,
          unlocked: true,
          unlockedAt: new Date(),
        },
        justUnlocked: true,
      });
      unlockedAchievements.add(achievementDef.id);
    }
  };

  // Check first analysis
  if (analysisCount === 1) {
    addIfNew(ACHIEVEMENTS.FIRST_ANALYSIS);
  }

  // Check perfect score
  if (score >= 90) {
    addIfNew(ACHIEVEMENTS.PERFECT_SCORE);
  }

  // Check reading time
  if (readingTimeMinutes <= 3) {
    addIfNew(ACHIEVEMENTS.SHORT_AND_SWEET);
  } else if (readingTimeMinutes >= 10) {
    addIfNew(ACHIEVEMENTS.LONG_FORM);
  }

  // Check kanji ratio (ideal: 0.2-0.3)
  if (kanjiRatio >= 0.2 && kanjiRatio <= 0.3) {
    addIfNew(ACHIEVEMENTS.KANJI_MASTER);
  }

  // Check sentence length score
  if (sentenceLengthScore >= 90) {
    addIfNew(ACHIEVEMENTS.SENTENCE_PRO);
  }

  // Check usage frequency
  if (analysisCount === 10) {
    addIfNew(ACHIEVEMENTS.FREQUENT_USER);
  } else if (analysisCount === 50) {
    addIfNew(ACHIEVEMENTS.EXPERT);
  }

  return newAchievements;
}

/**
 * Get all unlocked achievements
 */
export function getUnlockedAchievements(
  unlockedIds: Set<string>
): Achievement[] {
  return Object.values(ACHIEVEMENTS)
    .filter(achievement => unlockedIds.has(achievement.id))
    .map(achievement => ({
      ...achievement,
      unlocked: true,
    }));
}

/**
 * Get total achievement count
 */
export function getTotalAchievementCount(): number {
  return Object.keys(ACHIEVEMENTS).length;
}
