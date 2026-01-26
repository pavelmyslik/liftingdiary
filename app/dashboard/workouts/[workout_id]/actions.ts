"use server";

import { z } from "zod";
import { updateWorkout as updateWorkoutData } from "@/data/workouts";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const UpdateWorkoutSchema = z.object({
  workoutId: z.number().int().positive(),
  name: z.string().max(255).optional(),
  startedAt: z.coerce.date(),
});

type UpdateWorkoutInput = z.infer<typeof UpdateWorkoutSchema>;

export async function updateWorkout(input: UpdateWorkoutInput) {
  const validated = UpdateWorkoutSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false as const,
      error: validated.error.flatten().fieldErrors,
    };
  }

  const { userId } = await auth();
  if (!userId) {
    return {
      success: false as const,
      error: "Unauthorized",
    };
  }

  try {
    const updated = await updateWorkoutData(userId, validated.data.workoutId, {
      name: validated.data.name ?? null,
      startedAt: validated.data.startedAt,
    });

    if (!updated) {
      return {
        success: false as const,
        error: "Workout not found",
      };
    }

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/workouts/${validated.data.workoutId}`);
  } catch {
    return {
      success: false as const,
      error: "Failed to update workout",
    };
  }

  redirect("/dashboard");
}
