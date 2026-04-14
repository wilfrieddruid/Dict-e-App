// src/modules/dictations/dictations.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { SubmitDictationDto } from './dto/submit-dictation.dto';
import { calculateScore } from './utils/scoring.utils';

@Injectable()
export class DictationsService {
  constructor(private prisma: PrismaService) {}

  // ================================
  // LISTE DES DICTÉES
  // ================================
  async findAll(filters: { levelId?: string; difficulty?: string }) {
    const dictations = await this.prisma.dictation.findMany({
      where: {
        isActive: true,
        ...(filters.levelId    && { levelId: filters.levelId }),
        ...(filters.difficulty && { difficultyLevel: filters.difficulty }),
      },
      select: {
        dictationId:          true,
        levelId:              true,
        title:                true,
        content:              true,
        difficultyLevel:      true,
        category:             true,
        orderIndex:           true,
        wordCount:            true,
        estimatedTimeSeconds: true,
        ttsLanguage:          true,
        ttsSpeed:             true,
        // ⚠️ On n'expose PAS le content ici (évite la triche)
      },
      orderBy: { orderIndex: 'asc' },
    });

    return { dictations, total: dictations.length };
  }

  // ================================
  // DÉTAIL D'UNE DICTÉE (sans content)
  // ================================
  async findOne(dictationId: string, userId: string) {
    const dictation = await this.prisma.dictation.findUnique({
      where: { dictationId, isActive: true },
      select: {
        dictationId:          true,
        levelId:              true,
        title:                true,
        content:              true,
        difficultyLevel:      true,
        category:             true,
        wordCount:            true,
        estimatedTimeSeconds: true,
        ttsLanguage:          true,
        ttsSpeed:             true,
        ttsPitch:             true,
        // ⚠️ Pas de content ici non plus !
      },
    });

    if (!dictation) {
      throw new NotFoundException('Dictée introuvable');
    }

    // Récupérer la meilleure tentative de l'utilisateur
    const bestAttempt = await this.prisma.userProgress.findFirst({
      where: { userId, dictationId },
      orderBy: { score: 'desc' },
      select: { score: true, attemptNumber: true, completedAt: true },
    });

    return { ...dictation, bestAttempt };
  }

  // ================================
  // SOUMETTRE UNE RÉPONSE
  // ================================
  async submit(
    dictationId: string,
    userId: string,
    dto: SubmitDictationDto,
  ) {
    // 1. Récupérer la dictée AVEC le content (usage interne uniquement)
    const dictation = await this.prisma.dictation.findUnique({
      where: { dictationId, isActive: true },
    });

    if (!dictation) {
      throw new NotFoundException('Dictée introuvable');
    }

    // 2. Calculer le score
    const scoring = calculateScore(
      dictation.content,
      dto.userText,
      dictation.difficultyLevel,
    );

    // 3. Appliquer la pénalité des indices
    const hintPenalty  = dto.hintsUsed * 1.5; // -1.5 pt par indice
    const finalScore   = Math.max(0, 
      Math.round((scoring.score - hintPenalty) * 100) / 100
    );

    // 4. Déterminer le numéro de tentative
    const lastAttempt = await this.prisma.userProgress.findFirst({
      where: { userId, dictationId },
      orderBy: { attemptNumber: 'desc' },
      select: { attemptNumber: true },
    });
    const attemptNumber = (lastAttempt?.attemptNumber ?? 0) + 1;

    // 5. Enregistrer en BDD
    // (le trigger Supabase met à jour user_levels, user_statistics et users)
    const progress = await this.prisma.userProgress.create({
      data: {
        userId,
        dictationId,
        score:             finalScore,
        accuracy:          scoring.accuracy,
        errorsCount:       scoring.errorsCount,
        correctWords:      scoring.correctWords,
        totalWords:        scoring.totalWords,
        timeTakenSeconds:  dto.timeTakenSeconds,
        hintsUsed:         dto.hintsUsed,
        xpEarned:          scoring.xpEarned,
        coinsEarned:       scoring.coinsEarned,
        attemptNumber,
        ttsSpeedUsed:      dto.ttsSpeedUsed ?? 1.0,
      },
    });

    // 6. Retourner le résultat complet
    return {
      // Résultat
      score:        finalScore,
      scoreOnTwenty: `${finalScore}/20`,
      accuracy:     scoring.accuracy,
      stars:        scoring.stars,

      // Détail mots
      correctWords: scoring.correctWords,
      totalWords:   scoring.totalWords,
      errorsCount:  scoring.errorsCount,
      errors:       scoring.errors,

      // Pénalités
      hintsUsed:    dto.hintsUsed,
      hintPenalty,

      // Récompenses
      xpEarned:     scoring.xpEarned,
      coinsEarned:  scoring.coinsEarned,

      // Méta
      attemptNumber,
      timeTakenSeconds: dto.timeTakenSeconds,

      // Explication grammaticale
      grammarExplanation: dictation.grammarExplanation,

      // Texte correct (révélé APRÈS la soumission)
      correctText: dictation.content,
    };
  }

  // ================================
  // RÉCUPÉRER UN INDICE
  // ================================
  async getHint(dictationId: string, hintNumber: number) {
    const dictation = await this.prisma.dictation.findUnique({
      where: { dictationId, isActive: true },
      select: { hint1: true, hint2: true, hint3: true },
    });

    if (!dictation) {
      throw new NotFoundException('Dictée introuvable');
    }

    const hints: Record<number, string | null> = {
      1: dictation.hint1,
      2: dictation.hint2,
      3: dictation.hint3,
    };

    const hint = hints[hintNumber];

    if (!hint) {
      throw new NotFoundException(`Indice ${hintNumber} non disponible`);
    }

    return { hintNumber, hint };
  }
}