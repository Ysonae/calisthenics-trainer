import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const exercises = [
  {
    slug: 'dead-hang',
    name: 'Вис на турнике',
    kind: 'time',
    muscleGroup: 'back',
    description: 'Просто виси на перекладине, укрепляя хват.',
  },
  {
    slug: 'scapular-pull',
    name: 'Скапулярные подтягивания',
    kind: 'reps',
    muscleGroup: 'back',
    description: 'Подтягивание лопаток без сгибания рук.',
  },
  {
    slug: 'negative-pull-up',
    name: 'Негативные подтягивания',
    kind: 'reps',
    muscleGroup: 'back',
    description: 'Медленное опускание из верхней точки.',
  },
  {
    slug: 'australian-row',
    name: 'Австралийские подтягивания',
    kind: 'reps',
    muscleGroup: 'back',
    description: 'Горизонтальные подтягивания на низкой перекладине.',
  },
  {
    slug: 'pull-up',
    name: 'Подтягивания',
    kind: 'reps',
    muscleGroup: 'back',
    description: 'Классические подтягивания полным хватом.',
  },
];

type WorkoutExerciseSeed = {
  exerciseSlug: string;
  sets: number;
  reps?: number;
  durationSec?: number;
  restSec: number;
  order: number;
};
type WorkoutSeed = {
  slug: string;
  title: string;
  description?: string;
  exercises: WorkoutExerciseSeed[];
};

const workouts: WorkoutSeed[] = [
  {
    slug: 'day-a-basics',
    title: 'День A — Основы тяги',
    description: 'Базовая тренировка на освоение подтягиваний.',
    exercises: [
      {
        exerciseSlug: 'dead-hang',
        sets: 3,
        durationSec: 20,
        restSec: 60,
        order: 1,
      },
      {
        exerciseSlug: 'scapular-pull',
        sets: 3,
        reps: 8,
        restSec: 60,
        order: 2,
      },
      {
        exerciseSlug: 'negative-pull-up',
        sets: 3,
        reps: 5,
        restSec: 90,
        order: 3,
      },
    ],
  },
  {
    slug: 'day-b-volume',
    title: 'День B — Объём',
    description: 'Объёмная тренировка на спину.',
    exercises: [
      {
        exerciseSlug: 'australian-row',
        sets: 3,
        reps: 10,
        restSec: 60,
        order: 1,
      },
      {
        exerciseSlug: 'negative-pull-up',
        sets: 4,
        reps: 4,
        restSec: 90,
        order: 2,
      },
    ],
  },
];

type ProgramDaySeed = {
  dayNumber: number;
  workoutSlug?: string;
  isRest?: boolean;
};
type ProgramSeed = {
  slug: string;
  title: string;
  description: string;
  minPullups: number;
  maxPullups: number;
  days: ProgramDaySeed[];
};

const programs: ProgramSeed[] = [
  {
    slug: 'beginner-0',
    title: 'Старт с нуля',
    description: 'Для тех, кто пока не может подтянуться ни разу.',
    minPullups: 0,
    maxPullups: 0,
    days: [
      { dayNumber: 1, workoutSlug: 'day-a-basics' },
      { dayNumber: 2, isRest: true },
      { dayNumber: 3, workoutSlug: 'day-b-volume' },
      { dayNumber: 4, isRest: true },
      { dayNumber: 5, workoutSlug: 'day-a-basics' },
      { dayNumber: 6, isRest: true },
    ],
  },
];

async function main() {
  // 1. упражнения
  for (const ex of exercises) {
    await prisma.exercise.upsert({
      where: { slug: ex.slug },
      update: ex,
      create: ex,
    });
  }

  // 2. тренировки (нужна карта slug упражнений -> id)
  const allExercises = await prisma.exercise.findMany();
  const exerciseIdBySlug = new Map(allExercises.map((e) => [e.slug, e.id]));

  for (const w of workouts) {
    const links = w.exercises.map((we) => ({
      exerciseId: exerciseIdBySlug.get(we.exerciseSlug)!,
      sets: we.sets,
      reps: we.reps ?? null,
      durationSec: we.durationSec ?? null,
      restSec: we.restSec,
      order: we.order,
    }));

    await prisma.workout.upsert({
      where: { slug: w.slug },
      update: {
        title: w.title,
        description: w.description,
        exercises: { deleteMany: {}, create: links },
      },
      create: {
        slug: w.slug,
        title: w.title,
        description: w.description,
        exercises: { create: links },
      },
    });
  }

  // 3. программы (нужна карта slug тренировок -> id)
  const allWorkouts = await prisma.workout.findMany();
  const workoutIdBySlug = new Map(allWorkouts.map((w) => [w.slug, w.id]));

  for (const p of programs) {
    const days = p.days.map((d) => ({
      dayNumber: d.dayNumber,
      isRest: d.isRest ?? false,
      workoutId: d.workoutSlug ? workoutIdBySlug.get(d.workoutSlug)! : null,
    }));

    await prisma.program.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        description: p.description,
        minPullups: p.minPullups,
        maxPullups: p.maxPullups,
        workouts: { deleteMany: {}, create: days },
      },
      create: {
        slug: p.slug,
        title: p.title,
        description: p.description,
        minPullups: p.minPullups,
        maxPullups: p.maxPullups,
        workouts: { create: days },
      },
    });
  }

  console.log(
    `Seeded ${exercises.length} exercises, ${workouts.length} workouts, ${programs.length} programs`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
