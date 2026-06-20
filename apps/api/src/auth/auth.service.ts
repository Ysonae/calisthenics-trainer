import type { AuthResponse } from '@cali/shared';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';

type TelegramUser = { id: number; first_name: string; username?: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Проверяет подпись Telegram initData и возвращает данные юзера. */
  private validateInitData(initData: string): TelegramUser {
    const botToken = this.config.get<string>('TELEGRAM_BOT_TOKEN');
    if (!botToken) throw new UnauthorizedException('Bot token not configured');

    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    params.delete('hash');

    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const secretKey = createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    const computedHash = createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    // TODO: для прода заменить на crypto.timingSafeEqual (защита от timing-атак)
    if (computedHash !== hash) {
      throw new UnauthorizedException('Invalid initData signature');
    }

    const userRaw = params.get('user');
    if (!userRaw) throw new UnauthorizedException('No user in initData');

    return JSON.parse(userRaw) as TelegramUser;
  }

  /** Общая часть: создаёт/обновляет юзера и выдаёт JWT. */
  private async authenticate(tgUser: TelegramUser): Promise<AuthResponse> {
    const user = await this.prisma.user.upsert({
      where: { telegramId: String(tgUser.id) },
      update: {
        firstName: tgUser.first_name,
        username: tgUser.username ?? null,
      },
      create: {
        telegramId: String(tgUser.id),
        firstName: tgUser.first_name,
        username: tgUser.username ?? null,
      },
    });

    const token = await this.jwt.signAsync({ sub: user.id });

    return {
      token,
      user: {
        id: user.id,
        telegramId: user.telegramId,
        firstName: user.firstName,
        username: user.username,
      },
    };
  }

  /** Реальный вход через Telegram Mini App. */
  async login(initData: string): Promise<AuthResponse> {
    const tgUser = this.validateInitData(initData);
    return this.authenticate(tgUser);
  }

  /** Dev-вход для локальных тестов без Telegram (отключён в проде). */
  async devLogin(): Promise<AuthResponse> {
    if (this.config.get<string>('NODE_ENV') === 'production') {
      throw new UnauthorizedException('Dev login is disabled in production');
    }
    return this.authenticate({
      id: 99999,
      first_name: 'Dev',
      username: 'dev_user',
    });
  }
}
