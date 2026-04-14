import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { DictationsModule } from './modules/dictations/dictations.module';
import { LevelsModule } from './modules/levels/levels.module';
import { UsersModule } from './modules/users/users.module';

@Module({
  imports: [
    // Config globale (.env accessible partout)
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Rate limiting (100 requêtes / minute par IP)
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    PrismaModule,
    AuthModule,
    DictationsModule,
    LevelsModule,
    UsersModule,
  ],
})
export class AppModule {}
