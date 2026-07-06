import {
  ArcjetGuard,
  ArcjetModule as ArcjetNestModule,
  fixedWindow,
  shield,
  type ArcjetMode,
} from '@arcjet/nest';
import '@arcjet/transport';
import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ArcjetService } from './arcjet.service.js';

const DEFAULT_ARCJET_MODE: ArcjetMode = 'DRY_RUN';

function resolveArcjetMode(mode?: string): ArcjetMode {
  return mode === 'LIVE' ? 'LIVE' : DEFAULT_ARCJET_MODE;
}

@Global()
@Module({
  imports: [
    ConfigModule,
    ArcjetNestModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const key = configService.get<string>('ARCJET_KEY');

        if (!key) {
          throw new Error('ARCJET_KEY is required to configure Arcjet');
        }

        const mode = resolveArcjetMode(
          configService.get<string>('ARCJET_MODE'),
        );

        return {
          key,
          rules: [
            shield({ mode }),
            fixedWindow({
              mode,
              window: '60s',
              max: 10,
            }),
          ],
        };
      },
    }),
  ],
  providers: [
    ArcjetService,
    {
      provide: APP_GUARD,
      useClass: ArcjetGuard,
    },
  ],
  exports: [ArcjetService],
})
export class ArcjetModule {}
