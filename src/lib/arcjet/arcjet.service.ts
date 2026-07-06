import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

type ArcjetMode = 'LIVE' | 'DRY_RUN';

@Injectable()
export class ArcjetService {
  constructor(private readonly configService: ConfigService) {}

  get mode(): ArcjetMode {
    return this.configService.get<string>('ARCJET_MODE') === 'LIVE'
      ? 'LIVE'
      : 'DRY_RUN';
  }
}
