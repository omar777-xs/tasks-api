import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.disable('x-powered-by'); // don't advertise the framework in every response
  // Behind a proxy, read the visitor's address from X-Forwarded-For (TRUST_PROXY hops)
  const proxyHops = Number(process.env.TRUST_PROXY ?? 0);
  if (proxyHops > 0) app.set('trust proxy', proxyHops);

  // Check every request body and query against its DTO before it reaches a controller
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
