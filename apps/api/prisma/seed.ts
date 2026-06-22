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

// типы для тренировок-плейсхолдеров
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

async function main() {
  // 1. упражнения (как раньше)
  for (const ex of exercises) {
    await prisma.exercise.upsert({
      where: { slug: ex.slug },
      update: ex,
      create: ex,
    });
  }

  // 2. карта slug -> id, чтобы связать тренировки с упражнениями
  const all = await prisma.exercise.findMany();
  const idBySlug = new Map(all.map((e) => [e.slug, e.id]));

  // 3. тренировки с вложенными упражнениями
  for (const w of workouts) {
    const links = w.exercises.map((we) => ({
      exerciseId: idBySlug.get(we.exerciseSlug)!,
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
        exercises: { deleteMany: {}, create: links }, // пересоздаём связи
      },
      create: {
        slug: w.slug,
        title: w.title,
        description: w.description,
        exercises: { create: links }, // вложенная запись
      },
    });
  }

  console.log(
    `Seeded ${exercises.length} exercises, ${workouts.length} workouts`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
