import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { exercises, workouts, workoutExercises, sets } from "./schema";

const db = drizzle(process.env.DATABASE_URL!);

const USER_ID = "user_38I64HBT9CfLFQJ8pfEPLNR3Fu8";

async function seed() {
  console.log("🌱 Seeding database...\n");

  // 1. Insert exercises
  console.log("Inserting exercises...");
  const insertedExercises = await db
    .insert(exercises)
    .values([
      { name: "Bench Press" },
      { name: "Squat" },
      { name: "Deadlift" },
      { name: "Overhead Press" },
      { name: "Barbell Row" },
      { name: "Pull-up" },
      { name: "Dumbbell Curl" },
      { name: "Tricep Pushdown" },
    ])
    .returning({ id: exercises.id, name: exercises.name });

  console.log(`✓ Inserted ${insertedExercises.length} exercises`);

  // Create a map for easy lookup
  const exerciseMap = new Map(insertedExercises.map((e) => [e.name, e.id]));

  // 2. Insert workouts
  console.log("Inserting workouts...");
  const insertedWorkouts = await db
    .insert(workouts)
    .values([
      {
        userId: USER_ID,
        name: "Push Day",
        startedAt: new Date("2026-01-13T09:00:00"),
        completedAt: new Date("2026-01-13T10:15:00"),
      },
      {
        userId: USER_ID,
        name: "Pull Day",
        startedAt: new Date("2026-01-14T18:00:00"),
        completedAt: new Date("2026-01-14T19:20:00"),
      },
      {
        userId: USER_ID,
        name: "Leg Day",
        startedAt: new Date("2026-01-15T07:30:00"),
        completedAt: new Date("2026-01-15T08:45:00"),
      },
    ])
    .returning({ id: workouts.id, name: workouts.name });

  console.log(`✓ Inserted ${insertedWorkouts.length} workouts`);

  const workoutMap = new Map(insertedWorkouts.map((w) => [w.name, w.id]));

  // 3. Insert workout exercises
  console.log("Inserting workout exercises...");
  const insertedWorkoutExercises = await db
    .insert(workoutExercises)
    .values([
      // Push Day
      {
        workoutId: workoutMap.get("Push Day")!,
        exerciseId: exerciseMap.get("Bench Press")!,
        order: 1,
        notes: "Warm up with bar first",
      },
      {
        workoutId: workoutMap.get("Push Day")!,
        exerciseId: exerciseMap.get("Overhead Press")!,
        order: 2,
        notes: null,
      },
      {
        workoutId: workoutMap.get("Push Day")!,
        exerciseId: exerciseMap.get("Tricep Pushdown")!,
        order: 3,
        notes: "Rope attachment",
      },
      // Pull Day
      {
        workoutId: workoutMap.get("Pull Day")!,
        exerciseId: exerciseMap.get("Deadlift")!,
        order: 1,
        notes: "Belt on working sets",
      },
      {
        workoutId: workoutMap.get("Pull Day")!,
        exerciseId: exerciseMap.get("Barbell Row")!,
        order: 2,
        notes: null,
      },
      {
        workoutId: workoutMap.get("Pull Day")!,
        exerciseId: exerciseMap.get("Pull-up")!,
        order: 3,
        notes: "Weighted if possible",
      },
      {
        workoutId: workoutMap.get("Pull Day")!,
        exerciseId: exerciseMap.get("Dumbbell Curl")!,
        order: 4,
        notes: null,
      },
      // Leg Day
      {
        workoutId: workoutMap.get("Leg Day")!,
        exerciseId: exerciseMap.get("Squat")!,
        order: 1,
        notes: "ATG depth",
      },
      {
        workoutId: workoutMap.get("Leg Day")!,
        exerciseId: exerciseMap.get("Deadlift")!,
        order: 2,
        notes: "Romanian style",
      },
    ])
    .returning({ id: workoutExercises.id });

  console.log(`✓ Inserted ${insertedWorkoutExercises.length} workout exercises`);

  // Create array of workout exercise IDs in order
  const weIds = insertedWorkoutExercises.map((we) => we.id);

  // 4. Insert sets
  console.log("Inserting sets...");
  const insertedSets = await db
    .insert(sets)
    .values([
      // Bench Press (weIds[0]): 4 sets
      { workoutExerciseId: weIds[0], setNumber: 1, weight: "60", reps: 10 },
      { workoutExerciseId: weIds[0], setNumber: 2, weight: "80", reps: 8 },
      { workoutExerciseId: weIds[0], setNumber: 3, weight: "90", reps: 6 },
      { workoutExerciseId: weIds[0], setNumber: 4, weight: "90", reps: 5 },

      // Overhead Press (weIds[1]): 3 sets
      { workoutExerciseId: weIds[1], setNumber: 1, weight: "40", reps: 10 },
      { workoutExerciseId: weIds[1], setNumber: 2, weight: "50", reps: 8 },
      { workoutExerciseId: weIds[1], setNumber: 3, weight: "55", reps: 6 },

      // Tricep Pushdown (weIds[2]): 3 sets
      { workoutExerciseId: weIds[2], setNumber: 1, weight: "25", reps: 12 },
      { workoutExerciseId: weIds[2], setNumber: 2, weight: "30", reps: 10 },
      { workoutExerciseId: weIds[2], setNumber: 3, weight: "30", reps: 10 },

      // Deadlift (weIds[3]): 4 sets
      { workoutExerciseId: weIds[3], setNumber: 1, weight: "100", reps: 8 },
      { workoutExerciseId: weIds[3], setNumber: 2, weight: "120", reps: 6 },
      { workoutExerciseId: weIds[3], setNumber: 3, weight: "140", reps: 4 },
      { workoutExerciseId: weIds[3], setNumber: 4, weight: "150", reps: 3 },

      // Barbell Row (weIds[4]): 3 sets
      { workoutExerciseId: weIds[4], setNumber: 1, weight: "60", reps: 10 },
      { workoutExerciseId: weIds[4], setNumber: 2, weight: "70", reps: 8 },
      { workoutExerciseId: weIds[4], setNumber: 3, weight: "75", reps: 8 },

      // Pull-up (weIds[5]): 3 sets (bodyweight)
      { workoutExerciseId: weIds[5], setNumber: 1, weight: null, reps: 10 },
      { workoutExerciseId: weIds[5], setNumber: 2, weight: null, reps: 8 },
      { workoutExerciseId: weIds[5], setNumber: 3, weight: null, reps: 7 },

      // Dumbbell Curl (weIds[6]): 3 sets
      { workoutExerciseId: weIds[6], setNumber: 1, weight: "12", reps: 12 },
      { workoutExerciseId: weIds[6], setNumber: 2, weight: "14", reps: 10 },
      { workoutExerciseId: weIds[6], setNumber: 3, weight: "14", reps: 9 },

      // Squat (weIds[7]): 4 sets
      { workoutExerciseId: weIds[7], setNumber: 1, weight: "60", reps: 10 },
      { workoutExerciseId: weIds[7], setNumber: 2, weight: "100", reps: 8 },
      { workoutExerciseId: weIds[7], setNumber: 3, weight: "120", reps: 6 },
      { workoutExerciseId: weIds[7], setNumber: 4, weight: "130", reps: 5 },

      // Romanian Deadlift (weIds[8]): 3 sets
      { workoutExerciseId: weIds[8], setNumber: 1, weight: "80", reps: 10 },
      { workoutExerciseId: weIds[8], setNumber: 2, weight: "100", reps: 8 },
      { workoutExerciseId: weIds[8], setNumber: 3, weight: "100", reps: 8 },
    ])
    .returning({ id: sets.id });

  console.log(`✓ Inserted ${insertedSets.length} sets`);

  console.log("\n✅ Seeding complete!");
  console.log(`
Summary:
  - Exercises: ${insertedExercises.length}
  - Workouts: ${insertedWorkouts.length}
  - Workout Exercises: ${insertedWorkoutExercises.length}
  - Sets: ${insertedSets.length}
`);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
