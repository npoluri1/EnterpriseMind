"""Model Management API - runtime model switching, listing, configuration."""

import logging
from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel

from app.core.model_registry import ModelTier, get_model_registry

logger = logging.getLogger(__name__)
router = APIRouter()


class ModelInfo(BaseModel):
    id: str
    name: str
    provider: str
    tier: str
    description: str
    context_window: int
    supports_streaming: bool
    supports_vision: bool
    supports_tools: bool
    supports_image: bool
    supports_file: bool
    supports_audio: bool
    supports_video: bool
    cost_per_1k_input: float
    cost_per_1k_output: float


class ModelListResponse(BaseModel):
    active_model: ModelInfo
    active_tier: str
    free_models: list[ModelInfo]
    premium_models: list[ModelInfo]


class SwitchModelRequest(BaseModel):
    model_id: str


class SwitchTierRequest(BaseModel):
    tier: str


class SwitchModelResponse(BaseModel):
    success: bool
    message: str
    active_model: ModelInfo


@router.get("/models", response_model=ModelListResponse)
async def list_models():
    registry = get_model_registry()
    active = registry.get_active_model()
    return ModelListResponse(
        active_model=ModelInfo(
            id=active.id,
            name=active.name,
            provider=active.provider.value,
            tier=active.tier.value,
            description=active.description,
            context_window=active.context_window,
            supports_streaming=active.supports_streaming,
            supports_vision=active.supports_vision,
            supports_tools=active.supports_tools,
            supports_image=active.supports_image,
            supports_file=active.supports_file,
            supports_audio=active.supports_audio,
            supports_video=active.supports_video,
            cost_per_1k_input=active.cost_per_1k_input,
            cost_per_1k_output=active.cost_per_1k_output,
        ),
        active_tier=registry.get_active_tier().value,
        free_models=[
            ModelInfo(
                id=m.id, name=m.name, provider=m.provider.value, tier=m.tier.value,
                description=m.description, context_window=m.context_window,
                supports_streaming=m.supports_streaming, supports_vision=m.supports_vision,
                supports_tools=m.supports_tools,
                supports_image=m.supports_image, supports_file=m.supports_file,
                supports_audio=m.supports_audio, supports_video=m.supports_video,
                cost_per_1k_input=m.cost_per_1k_input,
                cost_per_1k_output=m.cost_per_1k_output,
            ) for m in registry.get_models_by_tier(ModelTier.FREE)
        ],
        premium_models=[
            ModelInfo(
                id=m.id, name=m.name, provider=m.provider.value, tier=m.tier.value,
                description=m.description, context_window=m.context_window,
                supports_streaming=m.supports_streaming, supports_vision=m.supports_vision,
                supports_tools=m.supports_tools,
                supports_image=m.supports_image, supports_file=m.supports_file,
                supports_audio=m.supports_audio, supports_video=m.supports_video,
                cost_per_1k_input=m.cost_per_1k_input,
                cost_per_1k_output=m.cost_per_1k_output,
            ) for m in registry.get_models_by_tier(ModelTier.PREMIUM)
        ],
    )


@router.post("/models/switch", response_model=SwitchModelResponse)
async def switch_model(body: SwitchModelRequest):
    registry = get_model_registry()
    success = registry.set_active_model(body.model_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Model '{body.model_id}' not found")
    active = registry.get_active_model()
    return SwitchModelResponse(
        success=True,
        message=f"Switched to {active.name}",
        active_model=ModelInfo(
            id=active.id, name=active.name, provider=active.provider.value,
            tier=active.tier.value, description=active.description,
            context_window=active.context_window, supports_streaming=active.supports_streaming,
            supports_vision=active.supports_vision, supports_tools=active.supports_tools,
            supports_image=active.supports_image, supports_file=active.supports_file,
            supports_audio=active.supports_audio, supports_video=active.supports_video,
            cost_per_1k_input=active.cost_per_1k_input, cost_per_1k_output=active.cost_per_1k_output,
        ),
    )


@router.post("/models/tier", response_model=SwitchModelResponse)
async def switch_tier(body: SwitchTierRequest):
    registry = get_model_registry()
    try:
        tier = ModelTier(body.tier.lower())
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid tier: {body.tier}. Use 'free' or 'premium'")
    registry.set_active_tier(tier)
    active = registry.get_active_model()
    return SwitchModelResponse(
        success=True,
        message=f"Switched to {tier.value} tier: {active.name}",
        active_model=ModelInfo(
            id=active.id, name=active.name, provider=active.provider.value,
            tier=active.tier.value, description=active.description,
            context_window=active.context_window, supports_streaming=active.supports_streaming,
            supports_vision=active.supports_vision, supports_tools=active.supports_tools,
            supports_image=active.supports_image, supports_file=active.supports_file,
            supports_audio=active.supports_audio, supports_video=active.supports_video,
            cost_per_1k_input=active.cost_per_1k_input, cost_per_1k_output=active.cost_per_1k_output,
        ),
    )


@router.get("/models/active", response_model=ModelInfo)
async def get_active_model():
    registry = get_model_registry()
    active = registry.get_active_model()
    return ModelInfo(
        id=active.id, name=active.name, provider=active.provider.value,
        tier=active.tier.value, description=active.description,
        context_window=active.context_window, supports_streaming=active.supports_streaming,
        supports_vision=active.supports_vision, supports_tools=active.supports_tools,
        supports_image=active.supports_image, supports_file=active.supports_file,
        supports_audio=active.supports_audio, supports_video=active.supports_video,
        cost_per_1k_input=active.cost_per_1k_input, cost_per_1k_output=active.cost_per_1k_output,
    )
