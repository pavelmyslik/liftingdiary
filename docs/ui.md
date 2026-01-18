# UI Coding Standards

This document outlines the UI coding standards for the Lifting Diary project.

## Component Library

**Use only [shadcn/ui](https://ui.shadcn.com/) components for all UI elements.**

### Rules

1. **DO NOT** create custom UI components
2. **DO NOT** use other component libraries (e.g., Material UI, Chakra, Ant Design)
3. **ONLY** use shadcn/ui components for buttons, inputs, modals, cards, etc.
4. Install shadcn/ui components as needed via `npx shadcn@latest add <component>`

### Available Components

Refer to the [shadcn/ui documentation](https://ui.shadcn.com/docs/components) for the full list of available components.

## Date Formatting

**Use [date-fns](https://date-fns.org/) for all date formatting.**

### Standard Date Format

Dates should be formatted with ordinal day, abbreviated month, and full year:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

### Implementation

```typescript
import { format } from "date-fns";

// Format: "do MMM yyyy" produces "1st Sep 2025"
const formattedDate = format(new Date(), "do MMM yyyy");
```

### Format Tokens

- `do` - Day of month with ordinal (1st, 2nd, 3rd, 4th, etc.)
- `MMM` - Abbreviated month name (Jan, Feb, Mar, etc.)
- `yyyy` - Full year (2025)
