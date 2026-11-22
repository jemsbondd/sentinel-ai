# Instructions for coding agents — Sentinel AI

Read docs/MASTER_PLAN.md before planning or editing. Treat it as the project baseline; ask the owner before changing scope, security or spending assumptions.

Work incrementally: inspect repository, identify smallest useful vertical slice, create feature branch, implement, run available checks, document exact results, and open a draft pull request. Never merge to main without owner approval. Explain progress and questions in Uzbek Latin; code identifiers and technical docs can be English.

First task after this documentation PR is approved:
1. Bootstrap FastAPI + Next.js TypeScript modular monorepo, PostgreSQL/Redis Docker Compose, .env.example and local README.
2. Implement /health API, web home/dashboard skeleton with mock data clearly marked, and unit/smoke tests.
3. Add GitHub Actions lint/test CI and security-conscious defaults.
4. Add stub AI Gateway with mock provider and interfaces for local Ollama and external API, but do not make billable calls.
5. Keep services runnable locally on WSL2 Ubuntu without GPU; no cloud resources required.

Security guardrails: no secrets in Git; no actual customer data; no Internet scanning or privileged discovery without scope approval; tenant isolation; avoid unsafe defaults; external AI calls require explicit opt-in and redaction. Do not overengineer, do not fabricate test results, and do not purchase/deploy anything.

Future work follows docs/MASTER_PLAN.md sprint sequence. Record assumptions, risks, open questions and acceptance criteria in PR descriptions. If permissions prevent writes, provide a patch and explicit instructions rather than claiming completion.
