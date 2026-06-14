import httpx
from fastapi import APIRouter, HTTPException, Query

router = APIRouter()

HF_API = "https://huggingface.co/api"

@router.get("/models")
async def hub_models(search: str = Query("", max_length=200), task: str = "", library: str = "", license: str = "", sort: str = "downloads", direction: int = -1, limit: int = 30, full: bool = False, config: bool = False):
    params = {"sort": sort, "direction": direction, "limit": limit, "full": full, "config": config}
    if search: params["search"] = search
    if task: params["task"] = task
    if library: params["library"] = library
    if license == "other": params["license"] = "other"
    elif license: params["license"] = license
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(f"{HF_API}/models", params=params)
        if r.status_code != 200:
            raise HTTPException(status_code=r.status_code, detail="HuggingFace API error")
        data = r.json()
        count = int(r.headers.get("X-Total-Count", len(data)))
        return {"models": data, "total": count}

@router.get("/datasets")
async def hub_datasets(search: str = Query("", max_length=200), modality: str = "", format: str = "", sort: str = "downloads", direction: int = -1, limit: int = 30):
    params = {"sort": sort, "direction": direction, "limit": limit}
    if search: params["search"] = search
    if modality: params["modality"] = modality
    if format == "other": params["format"] = "other"
    elif format: params["format"] = format
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(f"{HF_API}/datasets", params=params)
        if r.status_code != 200:
            raise HTTPException(status_code=r.status_code, detail="HuggingFace API error")
        data = r.json()
        count = int(r.headers.get("X-Total-Count", len(data)))
        return {"datasets": data, "total": count}

@router.get("/spaces")
async def hub_spaces(search: str = Query("", max_length=200), sort: str = "trending", limit: int = 30):
    params = {"sort": sort, "limit": limit}
    if search: params["search"] = search
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(f"{HF_API}/spaces", params=params)
        if r.status_code != 200:
            raise HTTPException(status_code=r.status_code, detail="HuggingFace API error")
        data = r.json()
        count = int(r.headers.get("X-Total-Count", len(data)))
        return {"spaces": data, "total": count}
