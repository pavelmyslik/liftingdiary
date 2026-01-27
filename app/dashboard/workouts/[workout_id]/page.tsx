import { redirect, notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getWorkoutById } from "@/data/workouts";
import { EditWorkoutForm } from "./edit-workout-form";

type Params = Promise<{ workout_id: string }>;

export default async function EditWorkoutPage({ params }: { params: Params }) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  const { workout_id } = await params;
  const workoutId = parseInt(workout_id, 10);

  if (isNaN(workoutId)) {
    notFound();
  }

  const workout = await getWorkoutById(userId, workoutId);

  if (!workout) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Edit Workout</CardTitle>
          </CardHeader>
          <CardContent>
            <EditWorkoutForm workout={workout} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
