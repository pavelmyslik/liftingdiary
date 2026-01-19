"use server";

import { z } from "zod";
import { createWorkout as createWorkoutData } from "@/data/workouts";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const CreateWorkoutSchema = z.object({
  name: z.string().max(255).optional(),
  startedAt: z.coerce.date(),
});

type CreateWorkoutInput = z.infer<typeof CreateWorkoutSchema>;

export async function createWorkout(input: CreateWorkoutInput) {
  const validated = CreateWorkoutSchema.safeParse(input);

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
    await createWorkoutData(userId, {
      name: validated.data.name,
      startedAt: validated.data.startedAt,
    });
    revalidatePath("/dashboard");
  } catch {
    return {
      success: false as const,
      error: "Failed to create workout",
    };
  }

  redirect("/dashboard");
}
