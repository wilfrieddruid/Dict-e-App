// // src/prisma.service.ts
// import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
// import { PrismaClient } from '@prisma/client';

// @Injectable()
// export class PrismaService extends PrismaClient 
//   implements OnModuleInit, OnModuleDestroy {

//   async onModuleInit() {
//     await this.$connect();
//     console.log('✅ Prisma connecté à Supabase');
//   }

//   async onModuleDestroy() {
//     await this.$disconnect();
//   }
// }


// src/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {

  constructor() {
    super({
      datasources: {
        db: {
          url: process.env.DATABASE_URL!,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('✅ Prisma connecté à Supabase');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
