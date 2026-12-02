# ClassFlow Agent Instructions

## Project architecture
- This repository is ClassFlow (the supplied VECTRA label does not match the checkout).
- Frontend: Angular 19 standalone components under `frontend-angular/src/app`, using signals, `HttpClient`, and role feature directories (`admin`, `student`, `teacher`).
- Backend: Spring Boot 4.1.1, Java 25, Spring MVC/Security/Data JPA under `backend-springboot/src/main/java/com/classflow/backendspringboot`.
- Database: MySQL. Flyway migrations live in `backend-springboot/src/main/resources/db/migration`; deployed migrations are immutable. Add a globally numbered migration for schema changes.
- Authentication uses server sessions and central Spring Security configuration. Reuse `User`, `Role`, current-user resolvers, and existing services; do not add a parallel auth or persistence model.

## Conventions and constraints
- Inspect relevant code and existing tests before making changes. Preserve existing working behavior and unrelated worktree changes.
- Keep API authorization in backend controllers/services, validate requests with Jakarta Validation, return safe errors, and enforce ownership/enrollment in queries or service logic.
- Use Angular standalone components, existing role route guards, typed API services, signals, and established UX patterns. UI guards are not security controls.
- File uploads/downloads must reuse `FileStorageService`, enforce size/type/ownership/access rules, and avoid exposing storage internals.
- Never commit secrets, use mock-only flows as production functionality, duplicate domain entities/services, or claim completion from the presence of UI alone.
- Prefer focused changes and tests for each workflow. Run relevant build/test/lint commands when feasible and report actual outcomes.
- Consult `.agents/skills` when a task matches a skill. If a skill is missing, document the limitation and use repository conventions.
- Graphify is optional architecture support. Use it only when installed and configured; otherwise record the limitation and map dependencies with repository search, imports, routes, and tests. Do not claim Graphify analysis without running it.
- Update `tasks.md` as each audit, implementation, and verification step progresses. A checkbox may be completed only with implementation evidence and successful relevant verification (or documented manual verification).
- Respect the current architecture and durable decisions in this file and `README.md`. Keep `docs/USER_STORIES_V1.md` aligned with verified behavior and isolate V2.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
