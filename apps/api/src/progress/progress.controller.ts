import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CurrentUserId } from 'src/auth/current-user.decorator';
import { CompleteDayDto } from './dto/complete-day.dto';

@Controller('me')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @UseGuards(JwtAuthGuard)
  @Get('current')
  getCurrent(@CurrentUserId() userId: string) {
    return this.progressService.getCurrent(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('complete')
  complete(@CurrentUserId() userId: string, @Body() dto: CompleteDayDto) {
    return this.progressService.completeCurrentDay(userId, dto);
  }
}
