// src/modules/dictations/utils/scoring.utils.ts
import { distance } from 'fastest-levenshtein';

export interface ScoringError {
  position: number;
  expected: string;
  received: string;
  type: 'spelling' | 'missing' | 'extra' | 'typo';
}

export interface ScoringResult {
  score: number;          // note sur 20
  accuracy: number;       // % de mots corrects
  correctWords: number;   // mots parfaitement corrects
  totalWords: number;     // total mots du texte
  errorsCount: number;    // nombre d'erreurs
  errors: ScoringError[]; // détail de chaque erreur
  xpEarned: number;       // XP gagné
  coinsEarned: number;    // coins gagnés
  stars: number;          // étoiles (1, 2 ou 3)
}

// Tolérance selon la difficulté
const TOLERANCE: Record<string, number> = {
  beginner:     2,  // 2 caractères de différence acceptés
  intermediate: 1,  // 1 caractère
  advanced:     1,  // 1 caractère
  expert:       0,  // aucune tolérance
};

export function calculateScore(
  correctText: string,
  userText: string,
  difficulty: string = 'beginner',
): ScoringResult {
  // 1. Normaliser les deux textes
  const correctWords = tokenize(correctText);
  const userWords    = tokenize(userText);

  const tolerance  = TOLERANCE[difficulty] ?? 1;
  const maxLength  = Math.max(correctWords.length, userWords.length);
  const errors: ScoringError[] = [];
  let correctCount = 0;

  // 2. Comparer mot par mot
  for (let i = 0; i < maxLength; i++) {
    const expected = correctWords[i] ?? '';
    const received = userWords[i]   ?? '';

    if (!received) {
      // Mot manquant
      errors.push({ position: i, expected, received, type: 'missing' });

    } else if (!expected) {
      // Mot en trop
      errors.push({ position: i, expected, received, type: 'extra' });

    } else {
      const dist = distance(
        normalize(expected),
        normalize(received),
      );

      if (dist === 0) {
        // Mot parfaitement correct
        correctCount++;
      } else if (dist <= tolerance) {
        // Dans la tolérance → typo légère
        correctCount++;
        errors.push({ position: i, expected, received, type: 'typo' });
      } else {
        // Faute d'orthographe
        errors.push({ position: i, expected, received, type: 'spelling' });
      }
    }
  }

  // 3. Calculer les métriques
  const accuracy     = correctWords.length > 0
    ? (correctCount / correctWords.length) * 100
    : 0;

  // Score sur 20 avec pénalité pour les indices (géré au niveau supérieur)
  const rawScore     = (accuracy / 100) * 20;
  const score        = Math.max(0, Math.min(20, 
    Math.round(rawScore * 100) / 100
  ));

  // 4. Étoiles
  const stars = score >= 18 ? 3 : score >= 14 ? 2 : score >= 10 ? 1 : 0;

  // 5. XP et coins
  const { xpEarned, coinsEarned } = calculateRewards(score, stars);

  return {
    score,
    accuracy:     Math.round(accuracy * 100) / 100,
    correctWords: correctCount,
    totalWords:   correctWords.length,
    errorsCount:  errors.filter(e => e.type !== 'typo').length,
    errors,
    xpEarned,
    coinsEarned,
    stars,
  };
}

// Calcul des récompenses selon le score
function calculateRewards(score: number, stars: number) {
  const baseXP    = 10;
  const scoreXP   = Math.floor(score * 2);    // max 40 XP pour 20/20
  const starsXP   = stars * 5;                // max 15 XP pour 3 étoiles
  const xpEarned  = baseXP + scoreXP + starsXP;

  const coinsEarned = stars * 5 + (score >= 18 ? 10 : 0); // bonus perfect

  return { xpEarned, coinsEarned };
}

// Découper le texte en mots (ignore ponctuation)
function tokenize(text: string): string[] {
  return text
    .trim()
    .split(/\s+/)
    .filter(w => w.length > 0);
}

// Normaliser un mot pour la comparaison
// (minuscules + suppression accents + ponctuation)
function normalize(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // supprime accents
    .replace(/[^a-z0-9]/g, '');      // supprime ponctuation
}