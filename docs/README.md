# North Star - Documentation

Seven documents. Each owns one question; none repeats another. If you need a fact twice, link it.

| Doc | Answers | Status |
|---|---|---|
| [PRD.md](PRD.md) | What we are building, for whom, in what order, at what cost | Forward-looking |
| [ARCHITECTURE.md](ARCHITECTURE.md) | How it is built - topology, boundaries, flows, failure modes | Mixed: current + target |
| [SCHEMA.md](SCHEMA.md) | The data model - tables, constraints, RLS, seed mapping | Forward-looking |
| [DESIGN.md](DESIGN.md) | The visual system - tokens, type, motion, accessibility | Mixed: current + new surfaces |
| [RULES.md](RULES.md) | How to work here - conventions, security, PR checklist | Current, binding |
| [CHANGELOG.md](CHANGELOG.md) | What shipped, per release, in user terms | Current |
| [ACTIVITY-LOG.md](ACTIVITY-LOG.md) | Why decisions were made during the build | Current |

> **State of the product.** North Star today is a **demo storefront**: no server, no database, no
> payments. Everything in `PRD.md` marked P0-P3, all of `SCHEMA.md`, and sections 3+ of
> `ARCHITECTURE.md` describe the target, not the repo. Each doc says so at the top.

## Read this first

| You are about to... | Read |
|---|---|
| Ship any change | [RULES.md](RULES.md) sections 1-3 |
| Build a feature | [PRD.md](PRD.md) for the story, then [ARCHITECTURE.md](ARCHITECTURE.md) for where it goes |
| Touch the database | [SCHEMA.md](SCHEMA.md), then [RULES.md](RULES.md) section 5 |
| Style a surface | [DESIGN.md](DESIGN.md) |
| Show a part anywhere | [ARCHITECTURE.md](ARCHITECTURE.md) section 2 - the fitment spine |
| Handle money, auth or webhooks | [RULES.md](RULES.md) section 6, then [ARCHITECTURE.md](ARCHITECTURE.md) section 5.3 |
| Open a PR | [RULES.md](RULES.md) section 9, and add a [CHANGELOG.md](CHANGELOG.md) entry |

## Keeping them honest

- **One owner per fact.** A number, rule or table name lives in exactly one doc. Everything else
  links to it. Two copies become two disagreeing copies.
- **Mark what is not built.** A doc that reads as though the store already takes payments is worse
  than no doc.
- **Docs move with the code.** A PR that changes a table updates `SCHEMA.md`; one that changes a rule
  updates `RULES.md`. Doc drift is reviewed as a defect.
- **Filenames are ALL-CAPITALS**, except this `README.md`.
- Root `CLAUDE.md` and `AGENTS.md` route agents into these documents; they do not duplicate them.
