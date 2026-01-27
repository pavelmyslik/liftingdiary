import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { parse, isValid } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkoutForm } from "./workout-form";

interface NewWorkoutPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function NewWorkoutPage({
  searchParams,
}: NewWorkoutPageProps) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  const params = await searchParams;
  let defaultDate: Date | undefined;

  if (params.date) {
    const parsed = parse(params.date, "yyyy-MM-dd", new Date());
    if (isValid(parsed)) {
      defaultDate = parsed;
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:px-8">
        <Card>
          <CardHeader>
            <CardTitle>Log New Workout</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkoutForm defaultDate={defaultDate} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
