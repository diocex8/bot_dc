---
name: hybrid-search-implementation
description: Combine vector and keyword search for improved retrieval. Use when implementing RAG systems, building search engines, or when neither approach alone provides sufficient recall.
---

# Hybrid Search Implementation

Patterns for combining vector similarity and keyword-based search.

## Core Concepts

### 1. Hybrid Search Architecture

```
Query → ┬─► Vector Search (Semantic) ──► Candidates ─┐
        │                                             │
        └─► Keyword Search (FTS5/BM25) ► Candidates ─┴─► RRF Fusion ─► Top-K Results
```

### 2. Reciprocal Rank Fusion (RRF)

```python
def reciprocal_rank_fusion(
    dense_ids: list[str],
    sparse_ids: list[str],
    k: int = 60,
) -> list[str]:
    scores: dict[str, float] = {}
    for rank, doc_id in enumerate(dense_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    for rank, doc_id in enumerate(sparse_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)
    return sorted(scores, key=lambda d: scores[d], reverse=True)
```

## Best Practices
- **Never skip keyword search** in industrial catalogs: SKU codes, dimensions (`5x10x366 cm`), and standards (`NIMF 15`) require exact token matching alongside semantic vectors.
- **Filter before fusion**: Apply tenant/client access control before ranking.
