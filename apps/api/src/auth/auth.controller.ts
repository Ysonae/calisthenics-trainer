import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { TelegramLoginDto } from './dto/telegram-login.dto';
import type { AuthResponse } from '@cali/shared';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('telegram')
  login(@Body() dto: TelegramLoginDto): Promise<AuthResponse> {
    return this.authService.login(dto.initData);
  }

  @Post('dev')
  devLogin(): Promise<AuthResponse> {
    return this.authService.devLogin();
  }
}
