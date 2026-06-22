import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class WorkoutService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.workout.findMany({
      orderBy: { title: 'asc' },
    });
  }

  findOne(id: string) {
    return this.prisma.workout.findUnique({
      where: { id },
      include: {
        exercises: {
          orderBy: { order: 'asc' },
          include: { exercise: true },
        },
      },
    });
  }
}
