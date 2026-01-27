import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { format, parse, isValid } from "date-fns";
import { getWorkoutsByDate } from "@/data/workouts";
import { DatePicker } from "./components/date-picker";
import { WorkoutList } from "./components/workout-list";

interface DashboardPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const params = await searchParams;
  let selectedDate = new Date();

  if (params.date) {
    const parsed = parse(params.date, "yyyy-MM-dd", new Date());
    if (isValid(parsed)) {
      selectedDate = parsed;
    }
  }

  const workouts = await getWorkoutsByDate(userId, selectedDate);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              Dashboard
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              View and manage your workouts
            </p>
          </div>

          <DatePicker selectedDate={selectedDate} />
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            Workouts for {format(selectedDate, "do MMM yyyy")}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {workouts.length} workout{workouts.length !== 1 ? "s" : ""}{" "}
            scheduled
          </p>
        </div>

        <WorkoutList workouts={workouts} selectedDate={selectedDate} />
      </main>
    </div>
  );
}
