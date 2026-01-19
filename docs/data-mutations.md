# Data Mutations Guidelines

## Core Principles

### Server Actions Only

**ALL data mutations in this application MUST be done via Server Actions.**

- **DO NOT** create Route Handlers (API routes) for mutations
- **DO NOT** perform database mutations directly in components
- **ALWAYS** use Server Actions defined in colocated `actions.ts` files

### Why Server Actions?

1. Type-safe end-to-end with TypeScript
2. Automatic request handling and error boundaries
3. Progressive enhancement support
4. Colocated with the features that use them

## Architecture

### Data Helpers in `/src/data`

All database mutation logic MUST be performed through helper functions located in the `/src/data` directory. These helpers wrap Drizzle ORM calls.

```
/src/data
  ├── exercises.ts      # Exercise-related queries and mutations
  ├── workouts.ts       # Workout-related queries and mutations
  ├── users.ts          # User-related queries and mutations
  └── ...
```

### Server Actions in Colocated `actions.ts`

Server Actions MUST be defined in `actions.ts` files colocated with the feature they serve.

```
/app
  ├── dashboard
  │   ├── page.tsx
  │   └── actions.ts    # Dashboard-related server actions
  ├── workouts
  │   ├── [id]
  │   │   ├── page.tsx
  │   │   └── actions.ts  # Single workout actions
  │   ├── new
  │   │   ├── page.tsx
  │   │   └── actions.ts  # Create workout actions
  │   └── ...
```

## Server Action Requirements

### 1. Typed Parameters (No FormData)

**Server Actions MUST use typed parameters. The `FormData` type is FORBIDDEN.**

```typescript
// CORRECT: Typed parameters
export async function createWorkout(data: {
  name: string;
  date: Date;
  exercises: Array<{ exerciseId: string; sets: number; reps: number }>;
}) {
  // ...
}

// WRONG: FormData is forbidden
export async function createWorkout(formData: FormData) {
  // NEVER do this
}
```

### 2. Zod Validation (Required)

**ALL Server Actions MUST validate their arguments using Zod.**

```typescript
// app/workouts/new/actions.ts
"use server";

import { z } from "zod";
import { createWorkout as createWorkoutData } from "@/src/data/workouts";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

const CreateWorkoutSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  date: z.coerce.date(),
  exercises: z.array(
    z.object({
      exerciseId: z.string().uuid(),
      sets: z.number().int().positive(),
      reps: z.number().int().positive(),
    })
  ),
});

type CreateWorkoutInput = z.infer<typeof CreateWorkoutSchema>;

export async function createWorkout(input: CreateWorkoutInput) {
  // 1. Validate input with Zod
  const validated = CreateWorkoutSchema.safeParse(input);

  if (!validated.success) {
    return {
      success: false,
      error: validated.error.flatten().fieldErrors,
    };
  }

  // 2. Authenticate user
  const session = await auth();
  if (!session?.user?.id) {
    return {
      success: false,
      error: "Unauthorized",
    };
  }

  // 3. Call data helper (which uses Drizzle ORM)
  try {
    const workout = await createWorkoutData(session.user.id, validated.data);
    revalidatePath("/dashboard");
    return { success: true, data: workout };
  } catch (error) {
    return {
      success: false,
      error: "Failed to create workout",
    };
  }
}
```

### 3. User Data Isolation (Critical)

**A logged-in user can ONLY mutate their own data. This is a non-negotiable security requirement.**

Every mutation helper MUST:

1. Accept the authenticated user's ID as a parameter
2. Include a `WHERE` clause filtering by `userId` for updates/deletes
3. Set `userId` on inserts
4. Never allow mutations to other users' data

## Data Helper Pattern

```typescript
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// CREATE: Always set userId
export async function createWorkout(
  userId: string,
  data: { name: string; date: Date }
) {
  const result = await db
    .insert(workouts)
    .values({
      ...data,
      userId, // ALWAYS set userId
    })
    .returning();

  return result[0];
}

// UPDATE: Always filter by userId
export async function updateWorkout(
  userId: string,
  workoutId: string,
  data: { name?: string; date?: Date }
) {
  const result = await db
    .update(workouts)
    .set(data)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include userId filter
      )
    )
    .returning();

  return result[0] ?? null;
}

// DELETE: Always filter by userId
export async function deleteWorkout(userId: string, workoutId: string) {
  const result = await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include userId filter
      )
    )
    .returning();

  return result[0] ?? null;
}
```

## Complete Example

### 1. Data Helper

```typescript
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function deleteWorkout(userId: string, workoutId: string) {
  const result = await db
    .delete(workouts)
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning();

  return result[0] ?? null;
}
```

### 2. Server Action

```typescript
// app/workouts/[id]/actions.ts
"use server";

import { z } from "zod";
import { deleteWorkout as deleteWorkoutData } from "@/src/data/workouts";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const DeleteWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
});

type DeleteWorkoutInput = z.infer<typeof DeleteWorkoutSchema>;

export async function deleteWorkout(input: DeleteWorkoutInput) {
  const validated = DeleteWorkoutSchema.safeParse(input);

  if (!validated.success) {
    return { success: false, error: "Invalid workout ID" };
  }

  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  const deleted = await deleteWorkoutData(
    session.user.id,
    validated.data.workoutId
  );

  if (!deleted) {
    return { success: false, error: "Workout not found" };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
```

### 3. Client Component Usage

```typescript
// app/workouts/[id]/delete-button.tsx
"use client";

import { deleteWorkout } from "./actions";
import { Button } from "@/components/ui/button";

export function DeleteWorkoutButton({ workoutId }: { workoutId: string }) {
  async function handleDelete() {
    const result = await deleteWorkout({ workoutId });

    if (!result.success) {
      // Handle error (e.g., show toast)
      console.error(result.error);
    }
  }

  return (
    <Button variant="destructive" onClick={handleDelete}>
      Delete Workout
    </Button>
  );
}
```

## Summary

| Practice | Status |
|----------|--------|
| Use Server Actions for mutations | **REQUIRED** |
| Colocate actions in `actions.ts` files | **REQUIRED** |
| Use typed parameters | **REQUIRED** |
| Validate with Zod | **REQUIRED** |
| Use `/src/data` helper functions | **REQUIRED** |
| Use Drizzle ORM | **REQUIRED** |
| Filter by userId in every mutation | **REQUIRED** |
| Create Route Handlers for mutations | **FORBIDDEN** |
| Use FormData type | **FORBIDDEN** |
| Skip Zod validation | **FORBIDDEN** |
| Mutations without userId filter | **FORBIDDEN** |
