"use client";

import { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Dumbbell, Clock, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const mockWorkouts = [
  {
    id: 1,
    name: "Push Day",
    exercises: ["Bench Press", "Overhead Press", "Tricep Dips"],
    duration: "45 min",
    completed: true,
  },
  {
    id: 2,
    name: "Pull Day",
    exercises: ["Deadlift", "Barbell Rows", "Bicep Curls"],
    duration: "50 min",
    completed: false,
  },
  {
    id: 3,
    name: "Leg Day",
    exercises: ["Squats", "Leg Press", "Calf Raises"],
    duration: "55 min",
    completed: false,
  },
];

export default function DashboardPage() {
  const [date, setDate] = useState<Date>(new Date());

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

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal sm:w-[220px]",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "do MMM yyyy") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(newDate) => newDate && setDate(newDate)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="mb-6">
          <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
            Workouts for {format(date, "do MMM yyyy")}
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {mockWorkouts.length} workout{mockWorkouts.length !== 1 ? "s" : ""}{" "}
            scheduled
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {mockWorkouts.map((workout) => (
            <Card
              key={workout.id}
              className={cn(
                "cursor-pointer transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900",
                workout.completed && "border-green-200 dark:border-green-900"
              )}
            >
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Dumbbell className="h-5 w-5 text-zinc-500 dark:text-zinc-400" />
                    {workout.name}
                  </CardTitle>
                  {workout.completed && (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Completed
                    </span>
                  )}
                </div>
                <CardDescription className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {workout.duration}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {workout.exercises.join(" · ")}
                  </p>
                  <ChevronRight className="h-5 w-5 text-zinc-400 dark:text-zinc-500" />
                </div>
              </CardContent>
            </Card>
          ))}

          {mockWorkouts.length === 0 && (
            <Card className="py-12">
              <CardContent className="flex flex-col items-center justify-center text-center">
                <Dumbbell className="mb-4 h-12 w-12 text-zinc-300 dark:text-zinc-700" />
                <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
                  No workouts scheduled
                </h3>
                <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                  Add a workout to get started
                </p>
                <Button className="mt-4">Add Workout</Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
