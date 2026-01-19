# Authentication Guidelines

This document outlines the authentication coding standards for the Lifting Diary project.

## Authentication Provider

**This application uses [Clerk](https://clerk.com/) for all authentication.**

### Rules

1. **DO NOT** implement custom authentication logic
2. **DO NOT** use other authentication providers (e.g., NextAuth, Auth0, Firebase Auth)
3. **ONLY** use Clerk's APIs and components for authentication
4. **ALWAYS** use `@clerk/nextjs` package for Next.js integration

## Setup

### ClerkProvider

The entire application must be wrapped with `ClerkProvider` in the root layout:

```typescript
// app/layout.tsx
import { ClerkProvider } from "@clerk/nextjs";

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  );
}
```

### Middleware

Clerk middleware is configured in `proxy.ts` to protect routes and handle authentication:

```typescript
// proxy.ts
import { clerkMiddleware } from "@clerk/nextjs/server";

export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

## Server-Side Authentication

### Getting the User ID in Server Components

**ALWAYS** use the `auth()` function from `@clerk/nextjs/server` in Server Components:

```typescript
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function ProtectedPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // userId is now available for database queries
  const data = await fetchUserData(userId);

  return <div>{/* render content */}</div>;
}
```

### Key Points

- `auth()` is an async function that must be awaited
- Always check if `userId` exists before proceeding
- Redirect unauthenticated users to `/sign-in`
- Pass `userId` to all data fetching functions (see `docs/data-fetching.md`)

## Client-Side Components

### Available Clerk Components

Use these pre-built components from `@clerk/nextjs`:

| Component | Purpose |
|-----------|---------|
| `<SignInButton>` | Renders a button that opens the sign-in modal |
| `<SignUpButton>` | Renders a button that opens the sign-up modal |
| `<SignedIn>` | Renders children only when user is authenticated |
| `<SignedOut>` | Renders children only when user is NOT authenticated |
| `<UserButton>` | Renders the user avatar with dropdown menu |

### Usage Example

```typescript
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";

export function Header() {
  return (
    <header>
      <SignedOut>
        <SignInButton mode="modal">
          <button>Sign In</button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button>Sign Up</button>
        </SignUpButton>
      </SignedOut>
      <SignedIn>
        <UserButton />
      </SignedIn>
    </header>
  );
}
```

### Modal vs Redirect Mode

- Use `mode="modal"` for in-page authentication modals (recommended)
- Use `mode="redirect"` to redirect to Clerk's hosted pages

## Environment Variables

Clerk requires the following environment variables:

```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
```

**NEVER** commit these values to version control. Use `.env.local` for local development.

## Summary

| Practice | Status |
|----------|--------|
| Use Clerk for authentication | **REQUIRED** |
| Wrap app with ClerkProvider | **REQUIRED** |
| Use `auth()` in Server Components | **REQUIRED** |
| Use Clerk UI components | **REQUIRED** |
| Pass userId to all data queries | **REQUIRED** |
| Custom authentication logic | **FORBIDDEN** |
| Other auth providers | **FORBIDDEN** |
| Committing API keys | **FORBIDDEN** |
