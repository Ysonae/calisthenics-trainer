import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { finished } from 'stream';
import { CompleteDayDto } from './dto/complete-day.dto';
import { error } from 'console';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrent(userId: string) {
    const userProgram = await this.prisma.userProgram.findUnique({
      where: { userId },
    });
    if (!userProgram) {
      throw new NotFoundException('Онбординг не пройден');
    }

    const day = await this.prisma.programWorkout.findUnique({
      where: {
        programId_dayNumber: {
          programId: userProgram.programId,
          dayNumber: userProgram.currentDay,
        },
      },
      include: {
        workout: {
          include: {
            exercises: {
              orderBy: { order: 'asc' },
              include: { exercise: true },
            },
          },
        },
      },
    });
    if (!day) {
      return { currentDay: userProgram.currentDay, finished: true, day: null };
    }
    return { currentDay: userProgram.currentDay, finished: false, day };
  }

  async completeCurrentDay(userId: string, dto: CompleteDayDto) {
    const userProgram = await this.prisma.userProgram.findUnique({
      where: { userId },
    });
    if (!userProgram) throw new NotFoundException('Онбординг не пройден');

    const day = await this.prisma.programWorkout.findUnique({
      where: {
        programId_dayNumber: {
          programId: userProgram.programId,
          dayNumber: userProgram.currentDay,
        },
      },
    });
    if (!day) throw new BadRequestException('Программа уже пройдена');

    if (day.isRest) {
      await this.prisma.userProgram.update({
        where: { userId },
        data: { currentDay: { increment: 1 } },
      });
      return {
        completed: day.dayNumber,
        rest: true,
        nextDay: userProgram.currentDay + 1,
      };
    }

    const [session] = await this.prisma.$transaction([
      this.prisma.workoutSession.create({
        data: {
          userId,
          programWorkoutId: day.id,
          dayNumber: day.dayNumber,
          results: {
            create: dto.results.map((r) => ({
              workoutExerciseId: r.workoutExerciseId,
              setNumber: r.setNumber,
              reps: r.reps ?? null,
              durationSec: r.durationSec ?? null,
            })),
          },
        },
        include: { results: true },
      }),
      this.prisma.userProgram.update({
        where: { userId },
        data: { currentDay: { increment: 1 } },
      }),
    ]);

    return {
      completed: day.dayNumber,
      rest: false,
      nextDay: userProgram.currentDay + 1,
      session,
    };
  }
}
