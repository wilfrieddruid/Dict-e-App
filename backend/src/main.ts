import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Sécurité headers HTTP
  app.use(helmet());

  // CORS (autorise le frontend à appeler l'API)
  app.enableCors({
    origin: '*', // en prod : mettre l'URL de l'app
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });

  // Validation automatique des DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // supprime les champs non déclarés
      forbidNonWhitelisted: true,
      transform: true, // convertit les types automatiquement
    }),
  );

  // Préfixe global des routes
  app.setGlobalPrefix('api/v1');

  // Documentation Swagger (http://localhost:3000/api/docs)
  const config = new DocumentBuilder()
    .setTitle('Dictée API')
    .setDescription("API de l'application de dictée gamifiée")
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3000;
  await app.listen(port);

  console.log(` API démarrée sur http://localhost:${port}`);
  console.log(` Swagger : http://localhost:${port}/api/docs`);
}

bootstrap();
