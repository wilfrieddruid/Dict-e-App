// src/modules/levels/levels.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';

@Injectable()
export class LevelsService {
  constructor(private prisma: PrismaService) {}

  // ================================
  // Utilitaire pour convertir Decimal en number
  // ================================
  private decimalToNumber(value: number | any | undefined): number {
    // Prisma renvoie un objet Decimal, on peut vérifier la présence de 'toNumber'
    if (value && typeof value.toNumber === 'function') return value.toNumber();
    return value ?? 0;
  }

  // ================================
  // TOUS LES NIVEAUX + ÉTAT USER
  // ================================
  async findAll(userId: string) {
    const levels = await this.prisma.level.findMany({
      orderBy: { orderIndex: 'asc' },
    });

    const userLevels = await this.prisma.userLevel.findMany({
      where: { userId },
    });

    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { totalXp: true, currentLevel: true },
    });

    const levelsWithProgress = levels.map((level, index) => {
      const userLevel = userLevels.find(
        ul => ul.levelId === level.levelId
      );

      const isUnlocked = index === 0
        ? true
        : userLevel?.isUnlocked ?? false;

      const previousLevel     = index > 0 ? levels[index - 1] : null;
      const previousUserLevel = previousLevel
        ? userLevels.find(ul => ul.levelId === previousLevel.levelId)
        : null;

      const previousProgress = this.decimalToNumber(previousUserLevel?.progressPercentage);

      const canUnlock = index === 0
        ? true
        : previousProgress >= Number(level.unlockRequirementPct);

      return {
        levelId:               level.levelId,
        levelName:             level.levelName,
        difficulty:            level.difficulty,
        description:           level.description,
        orderIndex:            level.orderIndex,
        colorHex:              level.colorHex,
        iconName:              level.iconName,
        totalDictations:       level.totalDictations,
        xpRequired:            level.xpRequired,
        unlockRequirementPct:  level.unlockRequirementPct,
        minScoreToValidate:    level.minScoreToValidate,
        completionXpBonus:     level.completionXpBonus,
        completionCoinsBonus:  level.completionCoinsBonus,
        isUnlocked,
        canUnlock,
        progressPercentage:    this.decimalToNumber(userLevel?.progressPercentage),
        dictationsCompleted:   userLevel?.dictationsCompleted ?? 0,
        bestAverageScore:      userLevel?.bestAverageScore ?? 0,
        isCompleted:           userLevel?.isCompleted ?? false,
        rewardsClaimed:        userLevel?.rewardsClaimed ?? false,
      };
    });

    return {
      levels: levelsWithProgress,
      userXp: user?.totalXp ?? 0,
      userCurrentLevel: user?.currentLevel ?? 1,
    };
  }

  // ================================
  // DÉTAIL D'UN NIVEAU
  // ================================
  async findOne(levelId: string, userId: string) {
    const level = await this.prisma.level.findUnique({ where: { levelId } });

    if (!level) throw new NotFoundException('Niveau introuvable');

    const userLevel = await this.prisma.userLevel.findUnique({
      where: { userId_levelId: { userId, levelId } },
    });

    return {
      ...level,
      isUnlocked:          userLevel?.isUnlocked ?? false,
      progressPercentage:  this.decimalToNumber(userLevel?.progressPercentage),
      dictationsCompleted: userLevel?.dictationsCompleted ?? 0,
      bestAverageScore:    userLevel?.bestAverageScore ?? 0,
      isCompleted:         userLevel?.isCompleted ?? false,
      rewardsClaimed:      userLevel?.rewardsClaimed ?? false,
      unlockedAt:          userLevel?.unlockedAt,
      completedAt:         userLevel?.completedAt,
    };
  }

  // ================================
  // DICTÉES D'UN NIVEAU + PROGRESSION
  // ================================
  async findDictations(levelId: string, userId: string) {
    const level = await this.prisma.level.findUnique({
      where: { levelId },
      select: { levelId: true, levelName: true, difficulty: true, colorHex: true },
    });

    if (!level) throw new NotFoundException('Niveau introuvable');

    const dictations = await this.prisma.dictation.findMany({
      where: { levelId, isActive: true },
      select: {
        dictationId: true,
        title: true,
        difficultyLevel: true,
        category: true,
        orderIndex: true,
        wordCount: true,
        estimatedTimeSeconds: true,
        ttsLanguage: true,
        ttsSpeed: true,
      },
      orderBy: { orderIndex: 'asc' },
    });

    const userProgress = await this.prisma.userProgress.findMany({
      where: { userId, dictationId: { in: dictations.map(d => d.dictationId) } },
      orderBy: { score: 'desc' },
    });

    const dictationsWithProgress = dictations.map(dictation => {
      const attempts = userProgress.filter(up => up.dictationId === dictation.dictationId);
      const bestAttempt = attempts[0] ?? null;
      const totalAttempts = attempts.length;

      return {
        ...dictation,
        isCompleted: bestAttempt ? Number(bestAttempt.score) >= 10 : false,
        bestScore: bestAttempt ? Number(bestAttempt.score) : null,
        totalAttempts,
        stars: bestAttempt
          ? Number(bestAttempt.score) >= 18 ? 3
          : Number(bestAttempt.score) >= 14 ? 2
          : Number(bestAttempt.score) >= 10 ? 1 : 0
          : 0,
      };
    });

    const completedCount = dictationsWithProgress.filter(d => d.isCompleted).length;
    const progressPct = dictations.length > 0
      ? Math.round((completedCount / dictations.length) * 100)
      : 0;

    return {
      level,
      dictations: dictationsWithProgress,
      totalDictations: dictations.length,
      completedDictations: completedCount,
      progressPercentage: progressPct,
    };
  }

  // ================================
  // MA PROGRESSION GLOBALE
  // ================================
  async getMyProgress(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      select: { totalXp: true, currentLevel: true, coins: true, streakDays: true },
    });

    const userLevels = await this.prisma.userLevel.findMany({
      where: { userId },
      include: { level: true },
      orderBy: { level: { orderIndex: 'asc' } },
    });

    const statistics = await this.prisma.userStatistics.findUnique({ where: { userId } });

    const activeLevel = userLevels.find(ul => ul.isUnlocked && !ul.isCompleted);
    const nextLevel = userLevels.find(ul => !ul.isUnlocked);

    return {
      totalXp: user?.totalXp ?? 0,
      currentLevel: user?.currentLevel ?? 1,
      coins: user?.coins ?? 0,
      streakDays: user?.streakDays ?? 0,
      xpToNextLevel: 100 - ((user?.totalXp ?? 0) % 100),
      activeLevel: activeLevel
        ? {
            levelId: activeLevel.levelId,
            levelName: activeLevel.level.levelName,
            progressPercentage: activeLevel.progressPercentage,
            dictationsCompleted: activeLevel.dictationsCompleted,
            totalDictations: activeLevel.level.totalDictations,
          }
        : null,
      nextLevelToUnlock: nextLevel
        ? {
            levelId: nextLevel.levelId,
            levelName: nextLevel.level.levelName,
            xpRequired: nextLevel.level.xpRequired,
            xpMissing: Math.max(0, nextLevel.level.xpRequired - (user?.totalXp ?? 0)),
          }
        : null,
      levelsSummary: userLevels.map(ul => ({
        levelId: ul.levelId,
        levelName: ul.level.levelName,
        difficulty: ul.level.difficulty,
        colorHex: ul.level.colorHex,
        isUnlocked: ul.isUnlocked,
        isCompleted: ul.isCompleted,
        progressPercentage: ul.progressPercentage,
      })),
      statistics: statistics
        ? {
            totalDictationsCompleted: statistics.totalDictationsCompleted,
            totalWordsWritten: statistics.totalWordsWritten,
            averageAccuracy: statistics.averageAccuracy,
            bestStreak: statistics.bestStreak,
            currentStreak: statistics.currentStreak,
            perfectScoresCount: statistics.perfectScoresCount,
          }
        : null,
    };
  }

  // ================================
  // RÉCLAMER RÉCOMPENSE NIVEAU
  // ================================
  async claimReward(levelId: string, userId: string) {
    const userLevel = await this.prisma.userLevel.findUnique({
      where: { userId_levelId: { userId, levelId } },
      include: { level: true },
    });

    if (!userLevel) throw new NotFoundException('Progression introuvable');
    if (!userLevel.isCompleted) throw new NotFoundException('Niveau non complété');
    if (userLevel.rewardsClaimed) throw new NotFoundException('Récompense déjà réclamée');

    await this.prisma.user.update({
      where: { userId },
      data: {
        totalXp: { increment: userLevel.level.completionXpBonus },
        coins: { increment: userLevel.level.completionCoinsBonus },
      },
    });

    await this.prisma.userLevel.update({
      where: { userId_levelId: { userId, levelId } },
      data: { rewardsClaimed: true },
    });

    return {
      message: 'Récompense réclamée !',
      xpEarned: userLevel.level.completionXpBonus,
      coinsEarned: userLevel.level.completionCoinsBonus,
    };
  }
}