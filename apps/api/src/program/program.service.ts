import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProgramService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.program.findMany({ orderBy: { minPullups: 'asc' } });
  }

  findOne(id: string) {
    return this.prisma.program.findUnique({
      where: { id },
      include: {
        workouts: {
          orderBy: { dayNumber: 'asc' },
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
        },
      },
    });
  }
}
