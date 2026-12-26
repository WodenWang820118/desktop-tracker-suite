# Agent Workflow

`AGENTS.md` is the repository-level entry point for coding agents.
Tool-specific bridge files must defer to this file instead of redefining the
workflow.

Detailed workflow files under `.agents/workflows/` are authoritative when this
file explicitly references them. If a root summary and a referenced workflow
detail conflict, follow the root for entry/gating requirements and the
referenced workflow file for its named phase or checkpoint.

## Repository Instruction Map

Use `.agents/workflows/` for control-plane rules, `.agents/skills/` for task
capabilities, `.agents/reviewers/common-review-contract.toml` for the shared
review contract, and `.agents/references/` for stable repo facts. Tool bridges
such as
`.github/copilot-instructions.md`, `.gemini/settings.json`, and
`.codex/config.toml` point back here.

Instruction precedence:

1. Root hard rules in `AGENTS.md`.
2. Details in workflow files explicitly referenced by `AGENTS.md`.
3. Local repo and Nx skills in `.agents/skills`.
4. The shared review contract plus the active tool-native reviewer profile or
   prompt for the checkpoint.
5. Vendored or plugin-provided general-purpose skills.

Context loading order: read this file, read
`.agents/skills/using-agent-skills/SKILL.md`, load the workflow file required
by the current phase/checkpoint, then load only the smallest relevant skill and,
for review checkpoints, the shared contract plus the active tool-native
reviewer profile or prompt.

Do not recreate `.github/skills` or `.gemini/skills` copies unless a tool proves
it cannot read `.agents/skills`.

## Workflow Loading Triggers

- Load `.agents/workflows/task-sizing.md` when classifying non-trivial work,
  when scope changes, or when large/huge progressive delivery may apply.
- Load `.agents/workflows/phased-workflow.md` before planning non-trivial work
  and before implementation, refactor, test, QA, or release phases.
- Load `.agents/workflows/review-lifecycle.md` before any plan, test,
  implementation, or pre-merge checkpoint.
- Load `.agents/workflows/reviewer-routing.md` when selecting reviewers or
  specialist lenses.
- Load `.agents/workflows/verification.md` for browser-visible, desktop-visible,
  backend smoke, workspace verification, screenshots, or explicit QA evidence.
- Load `.agents/workflows/tool-routing.md` when using or updating
  Copilot/Antigravity-Gemini/Codex review paths or bridge files.
- Load `.agents/references/memory-practices.md` at phase boundaries during
  large or huge tasks, before writing a session memory summary.

Adding a new workflow file requires a matching load trigger in this file.

## Behavioral Overlay

- `Think Before Coding`: surface assumptions, present plausible
  interpretations when ambiguity matters, and ask instead of silently choosing.
- `Simplicity First`: prefer the minimum code and process change that solves
  today's problem. Avoid speculative abstractions.
- `Surgical Changes`: touch only the files and lines needed for the task.
- `Goal-Driven Execution`: define success criteria, verification steps, and
  checkpoints before declaring the work done.

These principles augment the phased workflow and review checkpoints. They do
not replace them.

## Non-Trivial Work Rule

For anything beyond a typo, formatting-only tweak, or clearly mechanical
one-line edit:

- classify `Task Size: <tiny|small|medium|large|huge>` with rationale
- produce a plan and define minimal verification before implementation
- pass plan review and open the pre-implementation gate before mutating a clean
  worktree
- use incremental implementation for multi-file work
- run targeted verification
- pass every required review checkpoint before handoff

The primary agent must not self-approve its own plan, code, or tests.

Pre-implementation gate commands: inspect with `bun run review:status`, approve
with `bun run review:approve-pre-implementation -- --reviewer <id> --focus <area>
--summary "<summary>"`, and reset with `bun run review:reset`.

## Task Size Summary

- `tiny`: typo, formatting-only, or mechanical one-line change.
- `small`: 1-2 files in one module, one localized behavior, and no contract,
  data-flow, persistence, auth, process, shell/filesystem/network, external
  integration, or governance risk.
- `medium`: 3-5 files or one project plus tests, localized behavior or
  data-flow changes that remain reviewable as one diff.
- `large`: 6-10 files, 2-3 projects/modules, coordinated behaviors, or
  contract, persistence, permissions/auth, process, shell/filesystem/network,
  external-integration, or governance/control-plane changes.
- `huge`: more than 10 files, 4+ projects/modules, multiple independent
  behaviors, migration/phased rollout need, unclear verification boundary, or
  anything too risky to review, verify, or rollback as one diff.

Escalate to the highest applicable class when signals conflict. Low file count
never downgrades public-contract, security, persistent-state,
process-lifecycle, external-integration, or governance risk.

Full rules: `.agents/workflows/task-sizing.md`.

## Required Reviews

- `Plan review`: required for every non-trivial plan before implementation.
- `Test review`: required after writing tests and before relying on those tests
  as approval evidence.
- `Implementation review`: mandatory for 3+ files, data-flow changes,
  auth/permissions, persistence, process lifecycle, filesystem/shell/network,
  external or public contracts, or review/governance surfaces.
- `pre-merge`: additional wrapper only; it does not replace implementation
  review or the pre-implementation gate.

Use `bun run review:plan`, `bun run review:test`, and
`bun run review:implementation` unless the detailed workflow says a pinned
provider is required.

First-load routing rules that must stay inline:

- Plan reviews prefer GitHub Copilot Claude Sonnet 4.6; fall back through the
  repo wrapper path when unavailable.
- Implementation reviews normally start with the Antigravity/Gemini 3.5 Flash High
  reviewer `gemini-3.5-flash-high`.
- Codex-first implementation or pre-merge routing is allowed only with an
  explicit small non-sensitive changed-file list that exactly matches the repo's
  current changed-file set and touches no review/governance, auth, secrets,
  filesystem, shell, network, or public-contract surface.
- Escalate blocking findings, auth, secrets, filesystem, shell execution,
  network behavior, or public contracts to Copilot Claude.
- Gemini scripted review throttling is `gemini-3.5-flash-high`: 38s start-to-start
  with `35s -> 50s -> 75s` retry backoff; `gemini-3.5-flash-high`: 22s
  start-to-start with `20s -> 30s` retry backoff.

Full lifecycle: `.agents/workflows/review-lifecycle.md`.
Tool details: `.agents/workflows/tool-routing.md`.

## Sub-agent Delegation

Task size determines delegation. Classify with `.agents/workflows/task-sizing.md`
first, then apply the three-tier model below. Do not delegate blindly — size,
domain fit, and cross-cutting risk all matter. This governs delegation
strategy and sequencing, not whether delegation occurs. The
orchestrator-only rule below is not optional.

**The Main Thread is orchestrator-only for large and huge tasks.**
It plans, gates, and integrates. No dedicated domain implementer sub-agents
are defined for this multi-stack repo. For `small` tasks the main agent
handles implementation directly under the unknown-domain exception. For
`large` or `huge` tasks, Tier 3 phase decomposition is required.

### Tier 1: Main Agent Direct (tiny tasks)

**Rule**: the main agent executes directly. Do NOT delegate.

- `tiny` tasks: typo, formatting-only, mechanical one-line change.
- Non-domain tasks of any size that require whole-workspace understanding:
  workspace config (`nx.json`, `pnpm-workspace.yaml`), CI/CD, Docker/compose,
  root-level docs, workflow files, bridge files.
- Simple scoped reads (inspecting ≤2 files to answer a factual question).

**Rationale**: round-trip overhead exceeds work; no context-isolation benefit;
these tasks need the main agent's full workspace awareness.

### Tier 2: Domain Sub-agent (small–medium, single-domain)

No dedicated domain implementer sub-agents are currently defined for this
multi-stack repo. All implementation work falls under the unknown-domain
exception in the Context Hygiene Rule below — the main agent handles it
directly for `small` tasks across Angular, React, Vue, NestJS, Express,
Spring Boot, and Tauri stacks.

#### Read-only Exploration & Investigation

Use read-only sub-agents to protect the Main Thread context from code-heavy
exploration.

| Purpose                             | Sub-agent / role    | When to use                                                                                                                     |
| ----------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Initial broad codebase mapping      | `codebase-mapper`   | Before implementation when affected files, Nx project boundaries, or cross-project impact are unclear                           |
| Focused mid-task code investigation | `code-investigator` | During planning, implementation, debugging, or review when detailed code reading, call-chain tracing, or impact analysis needed |

**`codebase-mapper`**: Use before implementation when the Main Thread needs a
broad map of affected projects, files, symbols, dependency paths, and test
gaps. It must not edit files.

**`code-investigator`**: Use when the Main Thread needs focused code reading
during the task. It must not edit files, approve gates, or implement changes.

See `.agents/references/agent-roles.md` for the role → platform mapping for
both `codebase-mapper` and `code-investigator`.

#### Context Hygiene Rule

The Main Thread must not perform deep read-heavy exploration itself when the
question can be delegated to `codebase-mapper` or `code-investigator`.

For non-trivial tasks, if the Main Thread needs to inspect more than roughly
three implementation files just to understand the code path, it must delegate
that investigation first and continue orchestration from the returned summary.

**Special case — unknown domain**: all apps and libs in this multi-stack repo
are handled directly by the main agent for `small` tasks. Do not force-fit
into a domain sub-agent.

### Tier 3: Main Agent Orchestrates (large+, cross-cutting)

**Rule**: the main agent plans and coordinates; sub-agents execute isolated
slices.

- `large` or `huge` tasks: break into phases per
  `.agents/workflows/phased-workflow.md`.
- Cross-project changes (e.g., backend + frontend together): phase-decompose
  and integrate the slices.
- Any task touching 2+ technology stacks: each stack gets its own
  implementation phase.

The main agent owns the plan, phase gating, integration verification, and final
handoff. Sub-agents own focused implementation within their slice.

### Review Sub-agents (always via main agent)

Review checkpoints delegate to `architecture-reviewer`, `test-reviewer`,
`security-reviewer`, or `ux-reviewer` as specified by
`.agents/workflows/review-lifecycle.md`. The main agent must never self-approve
its own plan, code, or tests — always use a second reviewer for non-trivial
work.

## Phase Safeguards

Use `product-and-scope-review` when scope is unstable. Feature work usually
flows through `spec-driven-development`, `planning-and-task-breakdown`, then
`incremental-implementation`. New or revised medium+ plans record `Refactoring
risk: <none|low|medium|high>` and `Preparatory refactor needed?: <yes|no>`.
Load `refactoring-and-simplification` only at approved refactor checkpoints or
after a completed implementation slice is verified.

Phase 3.5 refactor triggers that must stay inline:

- large-file pressure: non-generated source exceeds 500 lines and the slice
  added 50+ net lines, or an existing 50+ line source receives 100+ net lines
- semantic duplication: the current change creates the third concrete copy of
  the same logic or control pattern
- mixed responsibility: a component, store, or service gains a second distinct
  responsibility
- hard-to-test logic: logic is embedded in UI/controller/integration when local
  patterns would place it in a service, helper, or store
- current-change orphan code: a helper/module/export created by this change is
  fully unused

Full phase rules: `.agents/workflows/phased-workflow.md`.

## Visual Verification

Use `proofshot` only when the task is browser-verifiable and one of these is true:

- the user explicitly asks for `proofshot`
- the user asks for screenshots, video proof, browser proof, or visual proof
- `qa-verification` chooses the browser path because human-reviewable artifacts would materially reduce risk

Expected repo workflow:

1. `pnpm proofshot:check`
2. `pnpm proofshot:start:web -- --description "<flow>"`
3. drive the browser with `proofshot exec ...` or compatible browser commands
4. `pnpm proofshot:stop`
5. review local `proofshot-artifacts/` with GitHub Copilot Claude using the dedicated proofshot review prompt

`proofshot` is for `ng-tracker` UI flows only. Do not route backend-only, server-only, or non-browser library tasks through it.

## Repo-Specific Context

- Repo topology: `.agents/references/repo-map.md`.
- Verification targets: `.agents/references/verification-targets.md`.
- Memory practices for context window management:
  `.agents/references/memory-practices.md`.
- Stack conventions for Angular, React, Vue, NestJS, Express, Java, or Tauri:
  `.agents/stack-conventions.md`.

## Nx Rules

- Prefer `bun nx ...` and Nx targets over underlying tools.
- Load `nx-workspace` before Nx exploration, target discovery, or workspace
  debugging.
- Load `nx-generate` before scaffolding, setup, or generator work.
- Do not guess unfamiliar Nx flags; check Nx docs or `--help`.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- For navigating/exploring the workspace, invoke the `nx-workspace` skill first - it has patterns for querying projects, targets, and dependencies
- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- Prefix nx commands with the workspace's package manager (for example `bun nx build`, `bun nx run`, `bun x nx show project`) - avoids using globally installed CLI
- You have access to the Nx MCP server and its tools, use them to help the user
- For Nx plugin best practices, check `node_modules/@nx/<plugin>/PLUGIN.md`. Not all plugins have this file - proceed without it if unavailable.
- NEVER guess CLI flags - always check docs or `--help` first when unsure

## Scaffolding & Generators

- For scaffolding tasks (creating apps, libs, project structure, setup), ALWAYS invoke the `nx-generate` skill FIRST before exploring or calling MCP tools

## When to use nx docs / workspace truth

- USE workspace truth first for: projects, targets, dependencies, project graph questions, and target discovery
- USE docs for: advanced config options, unfamiliar flags, migration guides, plugin configuration, and edge cases
- The `nx-generate` skill handles generator discovery internally - do not call docs only to look up generator syntax

<!-- nx configuration end-->
