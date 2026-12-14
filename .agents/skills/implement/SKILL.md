---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Call the project's `test-driven-development` process: red test first, then the minimal implementation, then green.

Run `npm run typecheck` regularly, single test files regularly, and the full `npm run typecheck && npm run lint && npm test` once at the end.

Once done, request the pre-merge audit described in `docs/opencode-handoff-auditoria.md` (Fase D) before any merge.

Commit your work to the current branch.
