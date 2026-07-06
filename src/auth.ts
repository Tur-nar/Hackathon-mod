import { ConfigService } from '@nestjs/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from '@better-auth/prisma-adapter';
import { PrismaService } from './lib/database/prisma.service.js';

function resolveTrustedOrigins(configService: ConfigService) {
  const origins = [
    configService.get<string>('BETTER_AUTH_URL'),
    ...(configService
      .get<string>('BETTER_AUTH_TRUSTED_ORIGINS')
      ?.split(',')
      .map((origin) => origin.trim()) ?? []),
  ].filter((origin): origin is string => Boolean(origin));

  return [...new Set(origins)];
}

export const createAuth = (
  prisma: PrismaService,
  configService: ConfigService,
) =>
  betterAuth({
    appName: 'Demo',
    baseURL: configService.get<string>('BETTER_AUTH_URL'),
    trustedOrigins: resolveTrustedOrigins(configService),
    database: prismaAdapter(prisma, {
      provider: 'postgresql',
    }),
    emailAndPassword: {
      enabled: true,
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          input: false,
          defaultValue: 'PARTICIPANT',
        },
      },
    },
  });
