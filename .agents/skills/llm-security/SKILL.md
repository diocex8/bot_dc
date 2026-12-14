---
name: llm-security
description: "Security guidelines for LLM applications based on OWASP Top 10 for LLM 2025. Use when building LLM apps, reviewing AI security, implementing RAG systems, or asking about LLM vulnerabilities like 'prompt injection' or 'check LLM security'. IMPORTANT: Always consult this skill when building chatbots, AI agents, RAG pipelines, tool-using LLMs, agentic systems, or any application that calls an LLM API (OpenAI, Anthropic, Gemini, etc.) — even if the user doesn't explicitly mention security."
---

# LLM Security Guidelines (OWASP Top 10 for LLM 2025)

Security rules for building secure LLM applications, based on the OWASP Top 10 for LLM Applications 2025.

## How to Use This Skill

**Proactive mode** — When building or reviewing LLM applications, automatically check for relevant security risks based on the application pattern. You don't need to wait for the user to ask about LLM security.

**Reactive mode** — When the user asks about LLM security, use the category mapping below as the review checklist for the bot and its adapters.

## What Are You Building?

| Building... | Priority Rules |
|-------------|---------------|
| **Chatbot / conversational AI** | Prompt Injection (LLM01), System Prompt Leakage (LLM07), Output Handling (LLM05), Unbounded Consumption (LLM10) |
| **RAG system** | Vector/Embedding Weaknesses (LLM08), Prompt Injection (LLM01), Sensitive Disclosure (LLM02), Misinformation (LLM09) |
| **AI agent with tools** | Excessive Agency (LLM06), Prompt Injection (LLM01), Output Handling (LLM05), Sensitive Disclosure (LLM02) |
| **LLM-powered API** | Unbounded Consumption (LLM10), Prompt Injection (LLM01), Output Handling (LLM05), Sensitive Disclosure (LLM02) |

## Categories

### Critical Impact
- **LLM01: Prompt Injection** - Prevent direct and indirect prompt manipulation; separate untrusted user input from system instructions; use deterministic topic guardrails before invoking RAG/tools.
- **LLM02: Sensitive Information Disclosure** - Protect PII, phone numbers, credentials, private roleplay memory and any per-user data; filter with hard parameterized SQL outside LLM control.
- **LLM03: Supply Chain** - Pin model versions and SDK dependencies.
- **LLM04: Data and Model Poisoning** - Validate documents ingested into RAG (`kb/wiki` -> vector index).
- **LLM05: Improper Output Handling** - Treat LLM output as untrusted; never execute raw SQL or shell from LLM output; validate structured outputs with Zod schemas before use.

### High Impact
- **LLM06: Excessive Agency** - Grant read-only tools/capabilities by default; require explicit permission and Zod validation before mutating Discord channels, roles, or character sheets.
- **LLM07: System Prompt Leakage** - Never place API keys or internal secrets in system prompts; block meta-queries asking for system instructions.
- **LLM08: Vector and Embedding Weaknesses** - Enforce tenant/customer metadata filtering at the database query layer, never via prompt alone.
- **LLM09: Misinformation** - Strict grounding in YAML character sheets and active scene memory; if a fact is missing from scene/memory, stay in character without inventing out-of-character permissions or system rules.
- **LLM10: Unbounded Consumption** - Enforce per-`usuario_id` and per-guild daily quotas in SQLite, message length caps, and token/cost budgets.
