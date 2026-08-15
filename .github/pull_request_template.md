## What & why

<!-- What does this change and why? Link the issue: Closes #123 -->

## How to test

<!-- Steps a reviewer can follow. Screenshots for UI changes. -->

## Checklist

- [ ] `npm run check` passes (lint + typecheck)
- [ ] New/changed API routes check the session and authorize the resource owner
- [ ] DB changes come with a new migration in `supabase/migrations/` (existing ones not edited)
- [ ] New env vars added to `.env.example`
- [ ] No secrets, `.env*` files, or debug `console.log` committed
