# Data Fetching Guidelines

## Core Principles

### Server Components Only

**ALL data fetching in this application MUST be done via Server Components.**

- **DO NOT** create Route Handlers (API routes) for fetching data
- **DO NOT** use client-side data fetching libraries (e.g., SWR, React Query) for initial data loads
- **ALWAYS** fetch data directly in Server Components and pass it down to Client Components as props

### Why Server Components?

1. Data fetching happens on the server, closer to the database
2. No client-side JavaScript needed for data fetching
3. Sensitive credentials never exposed to the client
4. Better performance with reduced client bundle size

## Database Queries

### Data Directory Structure

All database queries MUST be performed through helper functions located in the `/data` directory.

```
/data
  ├── exercises.ts      # Exercise-related queries
  ├── workouts.ts       # Workout-related queries
  ├── users.ts          # User-related queries
  └── ...
```

### Drizzle ORM

All database queries MUST use **Drizzle ORM**. Do not use raw SQL queries or other ORMs.

### User Data Isolation (CRITICAL)

**A logged-in user can ONLY access their own data. This is a non-negotiable security requirement.**

Every query function MUST:

1. Accept the authenticated user's ID as a parameter
2. Include a `WHERE` clause filtering by `userId`
3. Never expose data belonging to other users

#### Example Pattern

```typescript
// /data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// CORRECT: Always filter by userId
export async function getWorkouts(userId: string) {
  return await db
    .select()
    .from(workouts)
    .where(eq(workouts.userId, userId));
}

export async function getWorkoutById(userId: string, workoutId: string) {
  const result = await db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ALWAYS include userId filter
      )
    );
  return result[0] ?? null;
}

// WRONG: Never do this - exposes all users' data
export async function getAllWorkouts() {
  return await db.select().from(workouts); // SECURITY VULNERABILITY
}
```

### Usage in Server Components

```typescript
// app/dashboard/page.tsx
import { getWorkouts } from "@/data/workouts";
import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch data in Server Component
  const workouts = await getWorkouts(session.user.id);

  return <WorkoutList workouts={workouts} />;
}
```

## Summary

| Practice | Status |
|----------|--------|
| Fetch data in Server Components | **REQUIRED** |
| Use `/data` helper functions | **REQUIRED** |
| Use Drizzle ORM | **REQUIRED** |
| Filter by userId in every query | **REQUIRED** |
| Create Route Handlers for data fetching | **FORBIDDEN** |
| Client-side data fetching for initial loads | **FORBIDDEN** |
| Queries without userId filter | **FORBIDDEN** |
