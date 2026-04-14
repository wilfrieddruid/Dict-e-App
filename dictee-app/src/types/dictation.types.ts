// src/types/dictation.types.ts
export interface Dictation {
  dictationId:          string;
  levelId:              string;
  title:                string;
  difficultyLevel:      'beginner' | 'intermediate' | 'advanced' | 'expert';
  category:             string;
  orderIndex:           number;
  wordCount:            number;
  estimatedTimeSeconds: number;
  ttsLanguage:          string;
  ttsSpeed:             number;
  ttsPitch:             number;
  bestAttempt?:         BestAttempt;
}

export interface BestAttempt {
  score:         number;
  attemptNumber: number;
  completedAt:   string;
}

export interface ScoringError {
  position: number;
  expected: string;
  received: string;
  type:     'spelling' | 'missing' | 'extra' | 'typo';
}

export interface SubmitResult {
  score:              number;
  scoreOnTwenty:      string;
  accuracy:           number;
  stars:              number;
  correctWords:       number;
  totalWords:         number;
  errorsCount:        number;
  errors:             ScoringError[];
  hintsUsed:          number;
  hintPenalty:        number;
  xpEarned:           number;
  coinsEarned:        number;
  attemptNumber:      number;
  timeTakenSeconds:   number;
  grammarExplanation: string | null;
  correctText:        string;
}