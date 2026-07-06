import {
  BadRequestException,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ResponseInterceptor } from './common/interceptors/response/response.interceptor.js';

type CleanValidationError = {
  property: string;
  message: string;
};

function flattenValidationErrors(
  errors: ValidationError[],
  parentProperty?: string,
): CleanValidationError[] {
  return errors.flatMap((error) => {
    const property = parentProperty
      ? `${parentProperty}.${error.property}`
      : error.property;
    const constraintErrors = Object.values(error.constraints ?? {}).map(
      (message) => ({
        property,
        message,
      }),
    );
    const childErrors = flattenValidationErrors(error.children ?? [], property);

    return [...constraintErrors, ...childErrors];
  });
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException(flattenValidationErrors(errors)),
    }),
  );
  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:3000'],
    credentials: true,
  });
  app.useGlobalInterceptors(app.get(ResponseInterceptor));
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
