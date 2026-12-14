import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Check every request body against its DTO before it reaches a controller
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // drop fields the DTO does not declare
      forbidNonWhitelisted: true, // ...and answer 400 instead of dropping them silently
      transform: true, // turn the plain JSON into an instance of the DTO class
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
