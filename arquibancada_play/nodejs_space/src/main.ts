import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('Arquibancada Play API')
    .setDescription('API da plataforma de streaming de áudio para torcidas organizadas')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  
  // Prevent caching of Swagger docs
  app.use('/api-docs', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('Surrogate-Control', 'no-store');
    next();
  });

  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: 'Arquibancada Play API',
    customCss: `
      .swagger-ui .topbar { display: none; }
      .swagger-ui { background-color: #fafafa; }
      .swagger-ui .info .title { color: #1a202c; font-size: 2rem; }
      .swagger-ui .info .description { color: #4a5568; margin-top: 1rem; }
      .swagger-ui .opblock-tag { border-bottom: 2px solid #e2e8f0; }
      .swagger-ui .opblock { border-color: #cbd5e0; }
      .swagger-ui .btn.authorize { background-color: #3182ce; border-color: #3182ce; }
      .swagger-ui .btn.authorize:hover { background-color: #2c5282; border-color: #2c5282; }
    `,
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`Aplicação rodando na porta ${port}`);
  logger.log(`Documentação disponível em http://localhost:${port}/api-docs`);
}

bootstrap();
