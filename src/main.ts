import "dotenv/config";
import "reflect-metadata";
import * as path from "path";
import cookieParser from "cookie-parser";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { GlobalExceptionFilter } from "./common/filters/http-exception.filter";
import { LoggingInterceptor } from "./common/interceptors/logging.interceptor";
import { logger } from "./utils/logger";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useStaticAssets(path.join(__dirname, "..", "uploads"), { prefix: "/uploads" });
  app.use(cookieParser());
  app.setGlobalPrefix("api");

  app.enableCors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    })
  );
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Block ID Guard API")
    .setDescription("Secure identity & document verification backend")
    .setVersion("1.0.0")
    .addCookieAuth("token")
    .addTag("Auth", "Authentication & authorization")
    .addTag("Users", "User operations")
    .addTag("Documents", "Document management")
    .addTag("Admin", "Admin-only routes")
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("docs", app, swaggerDocument, {
    explorer: true,
    customSiteTitle: "Block ID Guard API Docs",
  });

  app.enableShutdownHooks();

  const port = Number(process.env.PORT) || 5000;
  await app.listen(port);
  logger.info(`Server running on port ${port}`);
}

bootstrap();
