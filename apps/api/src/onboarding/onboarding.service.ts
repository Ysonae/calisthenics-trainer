import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OnboardingDto } from './dto/onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(private readonly prisma: PrismaService) {}

  async complete(userId: string, dto: OnboardingDto) {
    const program = await this.prisma.program.findFirst({
      where: {
        minPullups: { lte: dto.maxPullups },
        maxPullups: { gte: dto.maxPullups },
      },
    });
    if (!program) {
      throw new NotFoundException('Подходящая программа не найдена');
    }

    const [, userProgram] = await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: {
          heightCm: dto.heightCm,
          weightKg: dto.weightKg,
          age: dto.age,
          gender: dto.gender,
          maxPullups: dto.maxPullups,
        },
      }),
      this.prisma.userProgram.upsert({
        where: { userId },
        update: { programId: program.id, currentDay: 1, startedAt: new Date() },
        create: { userId, programId: program.id },
      }),
    ]);

    return { program, userProgram };
  }
}
