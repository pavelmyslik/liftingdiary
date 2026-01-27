import Link from "next/link";
import { Dumbbell, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { WorkoutWithExercises } from "@/data/workouts";

interface WorkoutListProps {
  workouts: WorkoutWithExercises[];
  selectedDate: Date;
}

function formatDuration(startedAt: Date, completedAt: Date | null): string {
  if (!completedAt) return "In progress";

  const diffMs = completedAt.getTime() - startedAt.getTime();
  const diffMins = Math.round(diffMs / 60000);

  if (diffMins < 60) {
    return `${diffMins} min`;
  }

  const hours = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
}

export function WorkoutList({ workouts, selectedDate }: WorkoutListProps) {
  const year = selectedDate.getFullYear();
  const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
  const day = String(selectedDate.getDate()).padStart(2, "0");
  const dateParam = `${year}-${month}-${day}`;
  if (workouts.length === 0) {
    return (
      <Card className="py-12">
        <CardContent className="flex flex-col items-center justify-center text-center">
          <Dumbbell className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-700" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            No workouts scheduled
          </h3>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Add a workout to get started
          </p>
          <Button asChild className="mt-4">
            <Link href={`/dashboard/workout/new?date=${dateParam}`}>Add Workout</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {workouts.map((workout) => {
        const isCompleted = workout.completedAt !== null;

        return (
          <Link key={workout.id} href={`/dashboard/workouts/${workout.id}`}>
            <Card
              className={cn(
                "cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900",
                isCompleted && "border-green-200 dark:border-green-900"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                    {workout.name || "Workout"}
                  </CardTitle>
                  {isCompleted && (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Completed
                    </span>
                  )}
                </div>
                <CardDescription className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDuration(workout.startedAt, workout.completedAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {workout.exercises.length > 0
                      ? workout.exercises.join(" · ")
                      : "No exercises"}
                  </p>
                  <ChevronRight className="h-5 w-5 text-zinc-400 dark:text-zinc-500" />
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}

      <Button asChild className="w-full">
        <Link href={`/dashboard/workout/new?date=${dateParam}`}>Add Workout</Link>
      </Button>
    </div>
  );
}
