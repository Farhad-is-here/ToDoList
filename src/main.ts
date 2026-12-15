import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  app.use(cookieParser())

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  //---- Swagger
  const config = new DocumentBuilder()
    .setTitle('Todo API')
    .setDescription("Todo List API")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document)
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Swagger is available on: ${await app.getUrl()}/api`);
}
void bootstrap();
