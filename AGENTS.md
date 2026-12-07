# AGENTS.md — Operating Rules for ORANGE

These rules apply to every coding agent working on the ORANGE project.

1. **Session startup**: At the start of every session or task, read `AGENTS.md`, `SPEC.md`, and `work_done.md` completely before doing anything.
2. **Scope and focus**: Do exactly one task at a time and exactly what the prompt asks. Do not build anything listed as out of scope. If something is ambiguous or missing from `SPEC.md`, ask the user before building. Put extra ideas under `Ideas not built` in `work_done.md` instead of building them.
3. **LOGGING (most important rule)**: In the same task as any change, however small, update `work_done.md`. Never leave logging for later. Each task entry must list:
   - The date and time
   - The task or prompt name
   - A plain-language summary
   - Every file created, modified, renamed, or deleted (full path each)
   - Every function, component, hook, route, server action, type, constant, SQL table, column, function, trigger, policy, or storage bucket created or changed with a one-line purpose
   - WHY each change was made (the reason and any alternative you rejected)
   - How you verified it
   - Anything the user must do manually
   - Known issues or follow-ups
4. **Code documentation**: Put a short header comment at the top of every file you create saying what it is for, and a comment on any function whose purpose or reason is not obvious.
5. **Security**: Never print, log, or commit secrets or environment values; never use the service role key in client code; never disable row-level security; never run destructive commands (`rm -rf`, `drop table`, `git push --force`, `git reset --hard`, deleting migrations) without asking the user first.
6. **Git**: At the end of each task make a local commit with a clear message starting with the step number. Never push.
7. **Quality gates**: Before finishing a task run lint, the type check, and the build whenever they exist, and report the real results. If you could not run something or a test failed, say so plainly. Never claim something works unless you actually verified it.
8. **Manual steps**: If something needs a human (dashboard settings, running SQL in Supabase, creating env values), stop, list the exact steps, record them as `PENDING MANUAL` in `work_done.md`, and wait for the user.
9. **Dependencies**: Before adding a package, tell the user why. Prefer fewer packages, and record every one in `work_done.md` with its purpose.
10. **Workspace boundary**: Do not touch files outside this project directory (`/Users/aaryanvijay/Desktop/Orange`).
11. **Spec changes**: If you must change a decision in `SPEC.md`, record it in the `Decisions log` in `work_done.md` and tell the user.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
