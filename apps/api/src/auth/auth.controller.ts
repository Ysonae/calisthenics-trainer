import { Body, Controller, Post, UseGuards, Get } from '@nestjs/common';
import { AuthService } from './auth.service';
import { TelegramLoginDto } from './dto/telegram-login.dto';
import type { AuthResponse } from '@cali/shared';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUserId } from './current-user.decorator';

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

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUserId() userId: string) {
    return { userId };
  }
}
