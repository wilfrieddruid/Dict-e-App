// src/modules/users/users.service.ts
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // ================================
  // MON PROFIL COMPLET
  // ================================
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      include: { statistics: true },
    });

    if (!user) throw new NotFoundException('Utilisateur introuvable');

    // Progression dans les niveaux
    const userLevels = await this.prisma.userLevel.findMany({
      where: { userId },
      include: {
        level: {
          select: {
            levelName:  true,
            difficulty: true,
            colorHex:   true,
            iconName:   true,
          },
        },
      },
      orderBy: { level: { orderIndex: 'asc' } },
    });

    // Calcul du rang global (position dans le classement XP)
    const rank = await this.prisma.user.count({
      where: { totalXp: { gt: user.totalXp } },
    });

    return {
      // Profil de base
      userId:            user.userId,
      email:             user.email,
      username:          user.username,
      avatarUrl:         user.avatarUrl,
      preferredLanguage: user.preferredLanguage,
      createdAt:         user.createdAt,
      lastLogin:         user.lastLogin,

      // Progression
      totalXp:      user.totalXp,
      currentLevel: user.currentLevel,
      coins:        user.coins,
      streakDays:   user.streakDays,

      // XP vers prochain niveau global
      xpToNextLevel:     100 - (user.totalXp % 100),
      xpCurrentLevelPct: user.totalXp % 100,

      // Rang global (1er = meilleur)
      globalRank: rank + 1,

      // Stats rapides
      statistics: user.statistics
        ? {
            totalDictationsCompleted: user.statistics.totalDictationsCompleted,
            totalWordsWritten:        user.statistics.totalWordsWritten,
            totalTimeMinutes:         user.statistics.totalTimeMinutes,
            averageAccuracy:          user.statistics.averageAccuracy,
            bestStreak:               user.statistics.bestStreak,
            currentStreak:            user.statistics.currentStreak,
            perfectScoresCount:       user.statistics.perfectScoresCount,
            totalMultiplayerWins:     user.statistics.totalMultiplayerWins,
            totalMultiplayerGames:    user.statistics.totalMultiplayerGames,
          }
        : null,

      // Niveaux
      levels: userLevels.map(ul => ({
        levelId:            ul.levelId,
        levelName:          ul.level.levelName,
        difficulty:         ul.level.difficulty,
        colorHex:           ul.level.colorHex,
        iconName:           ul.level.iconName,
        isUnlocked:         ul.isUnlocked,
        isCompleted:        ul.isCompleted,
        progressPercentage: Number(ul.progressPercentage),
      })),
    };
  }

  // ================================
  // MODIFIER MON PROFIL
  // ================================
  async updateMe(userId: string, dto: UpdateProfileDto) {
    // Vérifier si le nouveau username est déjà pris
    if (dto.username) {
      const existing = await this.prisma.user.findFirst({
        where: {
          username: dto.username,
          NOT: { userId },        // pas moi
        },
      });
      if (existing) {
        throw new ConflictException('Ce pseudo est déjà utilisé');
      }
    }

    const updated = await this.prisma.user.update({
      where: { userId },
      data: {
        ...(dto.username          && { username: dto.username }),
        ...(dto.preferredLanguage && { preferredLanguage: dto.preferredLanguage }),
      },
      select: {
        userId:            true,
        username:          true,
        email:             true,
        preferredLanguage: true,
        avatarUrl:         true,
      },
    });

    return {
      message: 'Profil mis à jour',
      user:    updated,
    };
  }

  // ================================
  // MODIFIER MON AVATAR
  // ================================
  async updateAvatar(userId: string, dto: UpdateAvatarDto) {
    const updated = await this.prisma.user.update({
      where: { userId },
      data:  { avatarUrl: dto.avatarUrl },
      select: {
        userId:    true,
        username:  true,
        avatarUrl: true,
      },
    });

    return {
      message: 'Avatar mis à jour',
      user:    updated,
    };
  }

  // ================================
  // MES STATISTIQUES DÉTAILLÉES
  // ================================
  async getMyStatistics(userId: string) {
    const stats = await this.prisma.userStatistics.findUnique({
      where: { userId },
    });

    if (!stats) throw new NotFoundException('Statistiques introuvables');

    // Meilleures dictées (top 5 scores)
    const topScores = await this.prisma.userProgress.findMany({
      where:   { userId },
      orderBy: { score: 'desc' },
      take:    5,
      include: {
        dictation: {
          select: {
            title:           true,
            difficultyLevel: true,
            category:        true,
          },
        },
      },
    });

    // Erreurs fréquentes (mots souvent ratés)
    const recentErrors = await this.prisma.userProgress.findMany({
      where:   { userId, errorsCount: { gt: 0 } },
      orderBy: { completedAt: 'desc' },
      take:    10,
      select:  { errorsCount: true, accuracy: true, completedAt: true },
    });

    // Activité par jour (7 derniers jours)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentActivity = await this.prisma.userProgress.groupBy({
      by:    ['completedAt'],
      where: {
        userId,
        completedAt: { gte: sevenDaysAgo },
      },
      _count: { progressId: true },
      _avg:   { score: true },
    });

    return {
      // Stats globales
      global: {
        totalDictationsCompleted: stats.totalDictationsCompleted,
        totalWordsWritten:        stats.totalWordsWritten,
        totalTimeMinutes:         stats.totalTimeMinutes,
        averageAccuracy:          Number(stats.averageAccuracy),
        perfectScoresCount:       stats.perfectScoresCount,
      },

      // Streaks
      streaks: {
        currentStreak: stats.currentStreak,
        bestStreak:    stats.bestStreak,
      },

      // Multijoueur
      multiplayer: {
        totalGames:    stats.totalMultiplayerGames,
        totalWins:     stats.totalMultiplayerWins,
        winRate:       stats.totalMultiplayerGames > 0
          ? Math.round(
              (stats.totalMultiplayerWins / stats.totalMultiplayerGames) * 100
            )
          : 0,
      },

      // Top scores
      topScores: topScores.map(p => ({
        score:      Number(p.score),
        accuracy:   Number(p.accuracy),
        title:      p.dictation.title,
        difficulty: p.dictation.difficultyLevel,
        category:   p.dictation.category,
        date:       p.completedAt,
      })),

      // Activité récente
      recentActivity: recentActivity.map(a => ({
        date:         a.completedAt,
        dictations:   a._count.progressId,
        averageScore: Number(a._avg.score ?? 0),
      })),

      // Précision récente
      recentAccuracy: recentErrors.map(e => ({
        accuracy:    Number(e.accuracy),
        errorsCount: e.errorsCount,
        date:        e.completedAt,
      })),
    };
  }

  // ================================
  // MON HISTORIQUE DE DICTÉES
  // ================================
  async getMyHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      this.prisma.userProgress.findMany({
        where:   { userId },
        orderBy: { completedAt: 'desc' },
        skip,
        take:    limit,
        include: {
          dictation: {
            select: {
              title:           true,
              difficultyLevel: true,
              category:        true,
              level: {
                select: {
                  levelName: true,
                  colorHex:  true,
                },
              },
            },
          },
        },
      }),
      this.prisma.userProgress.count({ where: { userId } }),
    ]);

    return {
      history: history.map(p => ({
        progressId:      p.progressId,
        score:           Number(p.score),
        scoreOnTwenty:   `${Number(p.score)}/20`,
        accuracy:        Number(p.accuracy),
        stars:           Number(p.score) >= 18 ? 3
                       : Number(p.score) >= 14 ? 2
                       : Number(p.score) >= 10 ? 1 : 0,
        errorsCount:     p.errorsCount,
        timeTakenSeconds: p.timeTakenSeconds,
        hintsUsed:       p.hintsUsed,
        xpEarned:        p.xpEarned,
        coinsEarned:     p.coinsEarned,
        attemptNumber:   p.attemptNumber,
        completedAt:     p.completedAt,
        dictation: {
          title:      p.dictation.title,
          difficulty: p.dictation.difficultyLevel,
          category:   p.dictation.category,
          levelName:  p.dictation.level?.levelName,
          colorHex:   p.dictation.level?.colorHex,
        },
      })),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNext:    page < Math.ceil(total / limit),
        hasPrev:    page > 1,
      },
    };
  }

  // ================================
  // PROFIL PUBLIC D'UN USER
  // ================================
  async getPublicProfile(targetUserId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId: targetUserId, isActive: true },
      select: {
        userId:      true,
        username:    true,
        avatarUrl:   true,
        totalXp:     true,
        currentLevel: true,
        streakDays:  true,
        createdAt:   true,
        statistics:  {
          select: {
            totalDictationsCompleted: true,
            averageAccuracy:          true,
            bestStreak:               true,
            perfectScoresCount:       true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException('Utilisateur introuvable');

    // Rang global
    const rank = await this.prisma.user.count({
      where: { totalXp: { gt: user.totalXp } },
    });

    return {
      userId:       user.userId,
      username:     user.username,
      avatarUrl:    user.avatarUrl,
      totalXp:      user.totalXp,
      currentLevel: user.currentLevel,
      streakDays:   user.streakDays,
      globalRank:   rank + 1,
      memberSince:  user.createdAt,
      statistics:   user.statistics,
    };
  }
}