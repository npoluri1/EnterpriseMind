"""Search API - direct search across vector stores without LLM synthesis."""

from fastapi import APIRouter, Depends, Query, Request
from pydantic import BaseModel

router = APIRouter()


class SearchResult(BaseModel):
    id: str
    title: str
    content: str
    source_type: str
    url: str
    score: float
    tags: list[str]


class SearchResponse(BaseModel):
    query: str
    results: list[SearchResult]
    total: int
    collections_searched: list[str]


@router.get("/search", response_model=SearchResponse)
async def search(
    request: Request,
    q: str = Query(..., description="Search query"),
    collection: str = Query("all", description="Collection to search in"),
    top_k: int = Query(10, ge=1, le=50),
):
    embeddings = request.app.state.embeddings
    vector_store = request.app.state.vector_store

    query_vector = await embeddings.embed_text(q)

    collections = list(vector_store.COLLECTIONS.keys()) if collection == "all" else [collection]
    all_results = []

    for col in collections:
        results = await vector_store.search(query_vector, col, top_k=top_k)
        for r in results:
            all_results.append(SearchResult(
                id=r["id"],
                title=r["title"],
                content=r["content"][:500],
                source_type=r["source_type"],
                url=r["url"],
                score=r["score"],
                tags=r["tags"],
            ))

    all_results.sort(key=lambda x: x.score, reverse=True)
    return SearchResponse(
        query=q,
        results=all_results[:top_k],
        total=len(all_results),
        collections_searched=collections,
    )


@router.get("/collections")
async def list_collections(request: Request):
    vector_store = request.app.state.vector_store
    counts = await vector_store.list_collections()
    return {"collections": counts}
