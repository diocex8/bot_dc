---
name: rag-implementation
description: Build Retrieval-Augmented Generation (RAG) systems for LLM applications with vector databases and semantic search. Use when implementing knowledge-grounded AI, building document Q&A systems, or integrating LLMs with external knowledge bases.
---

# RAG Implementation

Master Retrieval-Augmented Generation (RAG) to build LLM applications that provide accurate, grounded responses using external knowledge sources.

## When to Use This Skill

- Building Q&A systems over proprietary documents
- Creating chatbots with current, factual information
- Implementing semantic search with natural language queries
- Reducing hallucinations with grounded responses
- Enabling LLMs to access domain-specific knowledge
- Enforcing strict metadata filtering by customer/tenant (`client_id`)

## Core Components

### 1. Vector Databases & Storage
- **SQLite / PostgreSQL (`pgvector` / `sqlite-vec` / Hybrid FTS5 + Cosine)**: Single-database architecture combining relational tables (`clientes`, `pedidos`, `consultas`) with vector embeddings and full-text search.

### 2. Embeddings (2026)
- **Google AI Studio (`gemini-embedding-001` / `text-embedding-004`)**: High-accuracy multilingual Spanish/English embeddings with configurable dimensionality (768d).
- **Local / Open-source fallback**: Deterministic TF-IDF/BM25 + FTS5 when offline or in pure unit test environments.

### 3. Two-Stage Customer-Isolated Retrieval
1. **Hard SQL Metadata Pre-Filter**:
   - Always filter at SQL level: `WHERE scope = 'public_company' OR client_id = :authenticated_client_id`.
   - Never rely on the LLM prompt to hide another client's data.
2. **Hybrid Scoring (BM25/FTS5 + Dense Vector Cosine)**:
   - Combine exact keyword matches (product dimensions like `5x10x366`, norms like `NIMF 15`, `KD-HT`) with semantic similarity using Reciprocal Rank Fusion (RRF).
3. **Grounded Generation**:
   - System prompt strictly forbids inventing prices, stock, or dimensions not present in retrieved chunks or SQL catalog rows.
