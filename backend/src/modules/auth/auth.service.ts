// src/modules/auth/auth.service.ts
import { 
  Injectable, 
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';
import { PrismaService } from '../../prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private supabase;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {

    // 🔍 DEBUG TEMPORAIRE
  console.log('SUPABASE_URL:', this.configService.get('SUPABASE_URL'));
  console.log('SERVICE_KEY existe:', !!this.configService.get('SUPABASE_SERVICE_KEY'));

    // Client Supabase avec la clé SERVICE (accès admin)
    this.supabase = createClient(
      this.configService.get('SUPABASE_URL')!,
    //   this.configService.get('SUPABASE_SERVICE_KEY')!,
    this.configService.get('SUPABASE_ANON_KEY')!,
    );
  }

  // ================================
  // INSCRIPTION
  // ================================
//   async register(dto: RegisterDto) {
//     // 1. Vérifier si username déjà pris
//     const existingUsername = await this.prisma.user.findUnique({
//       where: { username: dto.username },
//     });
//     if (existingUsername) {
//       throw new ConflictException('Ce pseudo est déjà utilisé');
//     }

//     // 2. Créer l'utilisateur dans Supabase Auth
//     const { data: authData, error: authError } = 
//       await this.supabase.auth.admin.createUser({
//         email: dto.email,
//         password: dto.password,
//         email_confirm: true, // on confirme auto pour le dev
//       });

//     if (authError) {
//       if (authError.message.includes('already registered')) {
//         throw new ConflictException('Cet email est déjà utilisé');
//       }
//       throw new InternalServerErrorException(authError.message);
//     }

//     // 3. Mettre à jour le username (le trigger a créé la ligne avec email)
//     await this.prisma.user.update({
//       where: { userId: authData.user.id },
//       data: { username: dto.username },
//     });

//     // 4. Générer les tokens
//     const tokens = await this.generateTokens(
//       authData.user.id, 
//       dto.email
//     );

//     return {
//       message: 'Inscription réussie !',
//       user: {
//         userId: authData.user.id,
//         email: dto.email,
//         username: dto.username,
//       },
//       ...tokens,
//     };
//   }

// Dans auth.service.ts — méthode register
  async register(dto: RegisterDto) {
  try {
    console.log('--- ÉTAPE 1 : Vérification username ---');
    const existingUsername = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });
    if (existingUsername) {
      throw new ConflictException('Ce pseudo est déjà utilisé');
    }
    console.log('✅ Username disponible');

    console.log('--- ÉTAPE 2 : Vérification email ---');
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingEmail) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    console.log('✅ Email disponible');

    console.log('--- ÉTAPE 3 : Supabase signUp ---');
    const { data: authData, error: authError } =
      await this.supabase.auth.signUp({
        email: dto.email,
        password: dto.password,
      });

    // Log complet de la réponse Supabase
    console.log('authData:', JSON.stringify(authData, null, 2));
    console.log('authError:', JSON.stringify(authError, null, 2));

    if (authError) {
      console.log('❌ Erreur Supabase:', authError.message, authError.status);
      throw new InternalServerErrorException(authError.message);
    }

    console.log('--- ÉTAPE 4 : Update username ---');
    await this.prisma.user.update({
      where: { userId: authData.user.id },
      data: { username: dto.username },
    });
    console.log('✅ Username mis à jour');

    const tokens = await this.generateTokens(authData.user.id, dto.email);

    return {
      message: 'Inscription réussie !',
      user: {
        userId: authData.user.id,
        email: dto.email,
        username: dto.username,
      },
      ...tokens,
    };

  } catch (error) {
    console.log('❌ ERREUR GLOBALE:', error.message);
    console.log('❌ STACK:', error.stack);
    throw error;
  }
}

  // ================================
  // CONNEXION
  // ================================
  async login(dto: LoginDto) {
    // 1. Authentifier via Supabase Auth
    const { data: authData, error: authError } = 
      await this.supabase.auth.signInWithPassword({
        email: dto.email,
        password: dto.password,
      });

    if (authError || !authData.user) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    // 2. Récupérer le profil complet
    const user = await this.prisma.user.findUnique({
      where: { userId: authData.user.id },
      include: { statistics: true },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Compte désactivé');
    }

    // 3. Mettre à jour last_login
    await this.prisma.user.update({
      where: { userId: user.userId },
      data: { lastLogin: new Date() },
    });

    // 4. Générer les tokens
    const tokens = await this.generateTokens(user.userId, user.email);

    return {
      message: 'Connexion réussie !',
      user: {
        userId: user.userId,
        email: user.email,
        username: user.username,
        avatarUrl: user.avatarUrl,
        totalXp: user.totalXp,
        currentLevel: user.currentLevel,
        coins: user.coins,
        streakDays: user.streakDays,
      },
      ...tokens,
    };
  }

  // ================================
  // RAFRAÎCHIR LE TOKEN
  // ================================
  async refreshToken(refreshToken: string) {
    try {
      // Vérifier le refresh token
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      // Vérifier que l'user existe toujours
      const user = await this.prisma.user.findUnique({
        where: { userId: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('Utilisateur introuvable');
      }

      // Générer de nouveaux tokens
      return this.generateTokens(user.userId, user.email);

    } catch {
      throw new UnauthorizedException('Refresh token invalide ou expiré');
    }
  }

  // ================================
  // MON PROFIL
  // ================================
  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { userId },
      include: { statistics: true },
    });

    if (!user) {
      throw new UnauthorizedException('Utilisateur introuvable');
    }

    return {
      userId: user.userId,
      email: user.email,
      username: user.username,
      avatarUrl: user.avatarUrl,
      totalXp: user.totalXp,
      currentLevel: user.currentLevel,
      coins: user.coins,
      streakDays: user.streakDays,
      preferredLanguage: user.preferredLanguage,
      createdAt: user.createdAt,
      statistics: user.statistics,
    };
  }

  // ================================
  // UTILITAIRE : Générer les tokens
  // ================================
  private async generateTokens(userId: string, email: string) {
    const payload = { sub: userId, email };

    const [accessToken, refreshToken] = await Promise.all([
      // Token court (15 minutes)
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRES_IN'),
      }),
      // Refresh token long (7 jours)
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN'),
      }),
    ]);

    return { accessToken, refreshToken };
  }
}