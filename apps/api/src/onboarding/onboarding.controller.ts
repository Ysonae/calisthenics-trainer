import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CurrentUserId } from 'src/auth/current-user.decorator';
import { OnboardingDto } from './dto/onboarding.dto';

@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  complete(@CurrentUserId() userId: string, @Body() dto: OnboardingDto) {
    return this.onboardingService.complete(userId, dto);
  }
}
