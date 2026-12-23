# Git workflow

`main` must always work. Nobody pushes to it directly: every change goes through a pull request.

## Daily routine

```bash
git switch main && git pull
git switch -c feat/recipe-form
# work, then:
git add <files>
git commit -m "feat(recipes): add the recipe form"
git push -u origin feat/recipe-form
```

Then open a pull request on GitHub.

**Branches:** `feat/…`, `fix/…`, `docs/…` or `chore/…`, followed by a few words.

**Commits:** `type(feature): what it does`, with the same types. Commit under your own account: the evaluators check that all four of us contributed.

## Pull requests

- Under 300 changed lines, merged the same day if possible.
- CI must be green, and one teammate must approve **after running the code**.
- The author merges, using **Squash and merge**, then deletes the branch.

A reviewer checks that it works, is understandable, validates input on both sides, checks permissions, and contains no secret.

## Stay up to date

At least once a day:

```bash
git fetch origin
git merge origin/main
```

After a merge, run `make`. If `package-lock.json` conflicts, never fix it by hand:

```bash
git checkout origin/main -- package-lock.json
npm install
```

## Dependencies

Tell the team before adding a library. Versions are pinned exactly, automatically. Upgrades get their own pull request.

## Migrations

- One person changes `schema.prisma` at a time: say so in the team chat first. The Backend Lead reviews it.
- Never edit or delete a merged migration. To fix one, create a new one.
- If `main` received a migration while you were creating yours, delete **your unmerged** one, merge `main`, and create it again.

## Files that need the team's agreement

| Files                                                                         | Talk to      |
| ----------------------------------------------------------------------------- | ------------ |
| `compose*.yaml`, Dockerfiles, `infra/`, `Makefile`, `scripts/`, `.github/`    | Platform Dev |
| `backend/prisma/`, `backend/src/config/`, `backend/src/server.ts`             | Backend Lead |
| `frontend/src/main.tsx`                                                       | UI Lead      |
| Root `package.json`, `tsconfig.base.json`, `eslint.config.js`, `.env.example` | Everyone     |

## GitHub settings (repository owner, once)

In **Settings > Rules > Rulesets**, protect `main`: require a pull request with 1 approval, and require the two CI checks to pass.
