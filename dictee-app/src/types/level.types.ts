// src/types/level.types.ts
export interface Level {
  levelId:              string;
  levelName:            string;
  difficulty:           'beginner' | 'intermediate' | 'advanced' | 'expert';
  description:          string;
  orderIndex:           number;
  colorHex:             string;
  iconName:             string;
  totalDictations:      number;
  xpRequired:           number;
  completionXpBonus:    number;
  completionCoinsBonus: number;

  // Progression user
  isUnlocked:          boolean;
  canUnlock:           boolean;
  progressPercentage:  number;
  dictationsCompleted: number;
  isCompleted:         boolean;
  rewardsClaimed:      boolean;
}