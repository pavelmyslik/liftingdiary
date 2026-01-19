# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Documentation Reference

**IMPORTANT:** Before generating any code, ALWAYS first refer to the appropriate documentation files in the `/docs` directory. These documents contain project-specific guidelines, patterns, and requirements that must be followed.

### Available Documentation

- **`docs/auth.md`** - Authentication guidelines using Clerk
- **`docs/data-fetching.md`** - Data fetching patterns, database query guidelines, and user data isolation requirements
- **`docs/data-mutations.md`** - Data mutation patterns, server actions, Zod validation, and Drizzle ORM helpers
- **`docs/ui.md`** - UI components and styling guidelines

## Commands

- `npm run dev` - Start development server (http://localhost:3000)
- `npm run build` - Production build
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Architecture

This is a Next.js 16 project using the App Router with React 19 and TypeScript.

**Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4

**Path alias:** `@/*` maps to project root (e.g., `@/app/page`)

**Styling:** Tailwind CSS with Geist font family (sans and mono variants available via CSS variables `--font-geist-sans` and `--font-geist-mono`)
