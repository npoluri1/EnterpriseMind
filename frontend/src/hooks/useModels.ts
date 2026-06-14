import { useState, useEffect, useCallback } from "react";
import type { ModelInfo, ModelListResponse } from "../types";
import { getModels, switchModel, switchTier } from "../services/api";

export function useModels() {
  const [models, setModels] = useState<ModelListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getModels();
      setModels(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load models");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  const switchToModel = async (modelId: string) => {
    try {
      const result = await switchModel(modelId);
      if (result.success) {
        await fetchModels();
      }
      return result;
    } catch (e) {
      throw e;
    }
  };

  const switchToTier = async (tier: string) => {
    try {
      const result = await switchTier(tier);
      if (result.success) {
        await fetchModels();
      }
      return result;
    } catch (e) {
      throw e;
    }
  };

  const activeModel: ModelInfo | null = models?.active_model ?? null;
  const activeTier: string = models?.active_tier ?? "premium";
  const freeModels: ModelInfo[] = models?.free_models ?? [];
  const premiumModels: ModelInfo[] = models?.premium_models ?? [];

  return {
    models,
    activeModel,
    activeTier,
    freeModels,
    premiumModels,
    loading,
    error,
    switchToModel,
    switchToTier,
    refresh: fetchModels,
  };
}
