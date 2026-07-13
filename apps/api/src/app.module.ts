import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { ExerciseModule } from './exercise/exercise.module';
import { WorkoutModule } from './workout/workout.module';
import { ProgramModule } from './program/program.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { ProgressModule } from './progress/progress.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, AuthModule, ExerciseModule, WorkoutModule, ProgramModule, OnboardingModule, ProgressModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
