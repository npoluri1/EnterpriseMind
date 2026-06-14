import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search, Download, ExternalLink, Heart, ChevronDown, ChevronLeft, ChevronRight,
  Filter, X, Grid3X3, List, Cpu, Globe, Cloud, Loader2, Layers, Tag, SlidersHorizontal,
  ChevronsLeft, ChevronsRight, Star, Clock, RefreshCw, Database, Eye,
  GitBranch, Zap, Terminal, Server, Brain, TrendingUp, Users, Hash,
  BarChart3, MessageSquare, FileText, BookOpen, Music, ImageIcon, Activity, AlertCircle, Flame, ArrowUp, Monitor,
  Plus, Code2, Mic, Lightbulb, ImagePlus, Settings, Upload, Sparkles, Network
} from "lucide-react";

// ── HuggingFace API ──
const HF_API = "https://huggingface.co/api/models";

// ── External Model Market Sources ──
interface ModelSource {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  fromColor: string;
  toColor: string;
  totalEstimate: string;
  description: string;
  providerUrl: string;
}

const MODEL_SOURCES: ModelSource[] = [
  {
    id: "huggingface",
    name: "Hugging Face",
    icon: <Heart className="w-4 h-4" />,
    color: "text-yellow-600",
    fromColor: "from-yellow-500",
    toColor: "to-orange-600",
    totalEstimate: "1,000,000+",
    description: "Open-source model repository with 1M+ models across all domains",
    providerUrl: "https://huggingface.co/models",
  },
  {
    id: "ollama",
    name: "Ollama",
    icon: <Terminal className="w-4 h-4" />,
    color: "text-green-600",
    fromColor: "from-green-500",
    toColor: "to-emerald-600",
    totalEstimate: "500+",
    description: "Local LLMs optimized for macOS and Linux with simple CLI",
    providerUrl: "https://ollama.com/library",
  },
  {
    id: "replicate",
    name: "Replicate",
    icon: <Cloud className="w-4 h-4" />,
    color: "text-blue-600",
    fromColor: "from-blue-500",
    toColor: "to-indigo-600",
    totalEstimate: "50,000+",
    description: "Cloud-hosted AI models with API access and Pay-As-You-Go",
    providerUrl: "https://replicate.com/explore",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    icon: <GitBranch className="w-4 h-4" />,
    color: "text-purple-600",
    fromColor: "from-purple-500",
    toColor: "to-pink-600",
    totalEstimate: "300+",
    description: "Unified API gateway to 300+ models from 20+ providers",
    providerUrl: "https://openrouter.ai/models",
  },
  {
    id: "local",
    name: "Local Models",
    icon: <Server className="w-4 h-4" />,
    color: "text-cyan-600",
    fromColor: "from-cyan-500",
    toColor: "to-teal-600",
    totalEstimate: "50+",
    description: "Local inference engines: llama.cpp, MLX, LM Studio, GPT4All",
    providerUrl: "",
  },
];

// ── Sample / Offline Models ──
const SAMPLE_MODELS: Record<string, any[]> = {
  huggingface: [
    { id: "meta-llama/Llama-3.3-70B-Instruct", pipeline_tag: "text-generation", downloads: 12500000, likes: 45200, library_name: "transformers", tags: ["70B", "pytorch"], lastModified: "2025-05-15T10:00:00Z", cardData: { params: "70B" } },
    { id: "mistralai/Mistral-Large-2", pipeline_tag: "text-generation", downloads: 8900000, likes: 28300, library_name: "transformers", tags: ["123B", "pytorch"], lastModified: "2025-04-28T08:00:00Z", cardData: { params: "123B" } },
    { id: "Qwen/Qwen3-8B-Instruct", pipeline_tag: "text-generation", downloads: 5600000, likes: 12400, library_name: "transformers", tags: ["8B", "pytorch"], lastModified: "2025-05-20T12:00:00Z", cardData: { params: "8B" } },
    { id: "google/gemma-4-26B-A4B-it", pipeline_tag: "image-text-to-text", downloads: 4200000, likes: 9800, library_name: "transformers", tags: ["26B", "pytorch"], lastModified: "2025-05-18T09:00:00Z", cardData: { params: "26B" } },
    { id: "deepseek-ai/DeepSeek-V3", pipeline_tag: "text-generation", downloads: 7800000, likes: 35100, library_name: "transformers", tags: ["671B", "pytorch"], lastModified: "2025-05-10T14:00:00Z", cardData: { params: "671B" } },
    { id: "nvidia/Llama-3.1-Nemotron-70B-Instruct", pipeline_tag: "text-generation", downloads: 3200000, likes: 8700, library_name: "transformers", tags: ["70B", "pytorch"], lastModified: "2025-04-20T11:00:00Z", cardData: { params: "70B" } },
    { id: "black-forest-labs/FLUX.1-dev", pipeline_tag: "text-to-image", downloads: 9800000, likes: 42100, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-05-22T16:00:00Z" },
    { id: "stabilityai/stable-diffusion-3.5-large", pipeline_tag: "text-to-image", downloads: 11500000, likes: 38900, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-05-12T10:00:00Z", cardData: { params: "8B" } },
    { id: "sentence-transformers/all-MiniLM-L6-v2", pipeline_tag: "sentence-similarity", downloads: 85000000, likes: 4900, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-12-01T08:00:00Z", cardData: { params: "22M" } },
    { id: "BAAI/bge-m3", pipeline_tag: "sentence-similarity", downloads: 12500000, likes: 3100, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2025-03-10T09:00:00Z", cardData: { params: "568M" } },
    { id: "openai-community/gpt2", pipeline_tag: "text-generation", downloads: 45000000, likes: 3300, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-15T10:00:00Z", cardData: { params: "124M" } },
    { id: "google-bert/bert-base-uncased", pipeline_tag: "fill-mask", downloads: 62000000, likes: 2700, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-05-20T08:00:00Z", cardData: { params: "110M" } },
    { id: "facebookai/xlm-roberta-base", pipeline_tag: "fill-mask", downloads: 18000000, likes: 840, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-12T11:00:00Z", cardData: { params: "278M" } },
    { id: "meta-llama/Llama-Guard-3-8B", pipeline_tag: "text-classification", downloads: 2100000, likes: 5600, library_name: "transformers", tags: ["8B", "pytorch"], lastModified: "2025-04-05T14:00:00Z", cardData: { params: "8B" } },
    { id: "Qwen/Qwen3-0.6B", pipeline_tag: "text-generation", downloads: 4800000, likes: 1300, library_name: "transformers", tags: ["0.6B", "pytorch"], lastModified: "2025-05-08T10:00:00Z", cardData: { params: "0.6B" } },
    { id: "hexgrad/Kokoro-82M", pipeline_tag: "text-to-speech", downloads: 10700000, likes: 6300, library_name: "transformers", tags: ["82M", "pytorch", "onnx"], lastModified: "2025-04-25T09:00:00Z", cardData: { params: "82M" } },
    { id: "openai/clip-vit-base-patch32", pipeline_tag: "zero-shot-image-classification", downloads: 15200000, likes: 959, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-18T07:00:00Z", cardData: { params: "87M" } },
    { id: "amazon/chronos-2", pipeline_tag: "time-series-forecasting", downloads: 9700000, likes: 324, library_name: "chronos-forecasting", tags: ["pytorch"], lastModified: "2025-03-22T13:00:00Z" },
    { id: "cross-encoder/ms-marco-MiniLM-L6-v2", pipeline_tag: "text-ranking", downloads: 50200000, likes: 262, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-11-05T10:00:00Z", cardData: { params: "22M" } },
    { id: "laion/clap-htsat-fused", pipeline_tag: "audio-classification", downloads: 13300000, likes: 104, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-10-15T08:00:00Z" },
    { id: "BAAI/bge-reranker-v2-m3", pipeline_tag: "text-classification", downloads: 10200000, likes: 1000, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2025-02-18T09:00:00Z", cardData: { params: "568M" } },
    { id: "Qwen/Qwen2.5-7B-Instruct", pipeline_tag: "text-generation", downloads: 8500000, likes: 1400, library_name: "transformers", tags: ["7B", "pytorch"], lastModified: "2025-04-10T11:00:00Z", cardData: { params: "7B" } },
    { id: "colbert-ir/colbertv2.0", pipeline_tag: "feature-extraction", downloads: 12000000, likes: 358, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-28T10:00:00Z" },
    { id: "BAAI/bge-small-en-v1.5", pipeline_tag: "feature-extraction", downloads: 38200000, likes: 487, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-12-20T08:00:00Z", cardData: { params: "38M" } },
    { id: "BAAI/bge-large-en-v1.5", pipeline_tag: "feature-extraction", downloads: 10000000, likes: 683, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2025-01-15T09:00:00Z", cardData: { params: "335M" } },
    { id: "google/electra-base-discriminator", pipeline_tag: "feature-extraction", downloads: 34800000, likes: 124, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-05T07:00:00Z", cardData: { params: "110M" } },
    { id: "nomic-ai/nomic-embed-text-v1.5", pipeline_tag: "sentence-similarity", downloads: 12300000, likes: 847, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2025-03-05T14:00:00Z", cardData: { params: "137M" } },
    { id: "sentence-transformers/all-mpnet-base-v2", pipeline_tag: "sentence-similarity", downloads: 23700000, likes: 1300, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-11-10T08:00:00Z", cardData: { params: "110M" } },
    { id: "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2", pipeline_tag: "sentence-similarity", downloads: 33600000, likes: 1300, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-10-20T09:00:00Z", cardData: { params: "118M" } },
    { id: "facebookai/roberta-base", pipeline_tag: "fill-mask", downloads: 10600000, likes: 614, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-07-15T10:00:00Z", cardData: { params: "125M" } },
    { id: "facebookai/roberta-large", pipeline_tag: "fill-mask", downloads: 9000000, likes: 300, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-20T08:00:00Z", cardData: { params: "355M" } },
    { id: "Qwen/Qwen3-4B", pipeline_tag: "text-generation", downloads: 10300000, likes: 635, library_name: "transformers", tags: ["4B", "pytorch"], lastModified: "2025-05-10T12:00:00Z", cardData: { params: "4B" } },
    { id: "Qwen/Qwen2.5-1.5B-Instruct", pipeline_tag: "text-generation", downloads: 7900000, likes: 738, library_name: "transformers", tags: ["1.5B", "pytorch"], lastModified: "2025-04-15T10:00:00Z", cardData: { params: "1.5B" } },
    { id: "Bingsu/adetailer", pipeline_tag: "feature-extraction", downloads: 9100000, likes: 722, library_name: "ultralytics", tags: ["pytorch"], lastModified: "2025-02-28T09:00:00Z" },
    { id: "autogluon/chronos-bolt-small", pipeline_tag: "time-series-forecasting", downloads: 7900000, likes: 43, library_name: "pytorch", tags: ["pytorch"], lastModified: "2025-04-01T14:00:00Z" },
    { id: "meta-llama/Llama-3.2-11B-Vision-Instruct", pipeline_tag: "image-text-to-text", downloads: 9800000, likes: 32100, library_name: "transformers", tags: ["11B", "pytorch"], lastModified: "2025-05-25T10:00:00Z", cardData: { params: "11B" } },
    { id: "mistralai/Mixtral-8x22B-Instruct", pipeline_tag: "text-generation", downloads: 6700000, likes: 18400, library_name: "transformers", tags: ["141B", "pytorch"], lastModified: "2025-04-08T09:00:00Z", cardData: { params: "141B" } },
    { id: "01-ai/Yi-1.5-34B", pipeline_tag: "text-generation", downloads: 3400000, likes: 7200, library_name: "transformers", tags: ["34B", "pytorch"], lastModified: "2025-03-20T11:00:00Z", cardData: { params: "34B" } },
    { id: "cohere/command-r-plus", pipeline_tag: "text-generation", downloads: 2100000, likes: 6100, library_name: "transformers", tags: ["pytorch"], lastModified: "2025-04-12T14:00:00Z", cardData: { params: "104B" } },
    { id: "databricks/dbrx-instruct", pipeline_tag: "text-generation", downloads: 1800000, likes: 4800, library_name: "transformers", tags: ["132B", "pytorch"], lastModified: "2025-03-28T10:00:00Z", cardData: { params: "132B" } },
    { id: "google/paligemma-3b-mix-224", pipeline_tag: "image-text-to-text", downloads: 5200000, likes: 8900, library_name: "transformers", tags: ["3B", "pytorch"], lastModified: "2025-05-05T09:00:00Z", cardData: { params: "3B" } },
    { id: "runwayml/stable-diffusion-v1-5", pipeline_tag: "text-to-image", downloads: 48000000, likes: 14200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2024-10-01T08:00:00Z" },
    { id: "openai/clip-vit-large-patch14", pipeline_tag: "zero-shot-image-classification", downloads: 9300000, likes: 2000, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-10T07:00:00Z", cardData: { params: "428M" } },
    { id: "huggingface/distilbert-base-uncased", pipeline_tag: "fill-mask", downloads: 28000000, likes: 1200, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-01T10:00:00Z", cardData: { params: "67M" } },
    // ── Extended models for 100/page pagination ──
    { id: "microsoft/phi-4", pipeline_tag: "text-generation", downloads: 9800000, likes: 12400, library_name: "transformers", tags: ["14B", "pytorch"], lastModified: "2025-06-01T10:00:00Z", cardData: { params: "14B" } },
    { id: "anthropic/claude-3.5-sonnet", pipeline_tag: "text-generation", downloads: 32000000, likes: 72100, library_name: "transformers", tags: ["proprietary"], lastModified: "2025-06-02T09:00:00Z" },
    { id: "google/gemini-2.0-flash", pipeline_tag: "text-generation", downloads: 25000000, likes: 54300, library_name: "transformers", tags: ["proprietary"], lastModified: "2025-06-01T08:00:00Z" },
    { id: "x-ai/grok-2", pipeline_tag: "text-generation", downloads: 12000000, likes: 21400, library_name: "transformers", tags: ["proprietary"], lastModified: "2025-05-28T10:00:00Z" },
    { id: "cohere/command-r-08-2024", pipeline_tag: "text-generation", downloads: 5600000, likes: 8900, library_name: "transformers", tags: ["35B", "pytorch"], lastModified: "2025-05-25T09:00:00Z", cardData: { params: "35B" } },
    { id: "mistralai/Mistral-7B-Instruct-v0.3", pipeline_tag: "text-generation", downloads: 15000000, likes: 28500, library_name: "transformers", tags: ["7B", "pytorch"], lastModified: "2025-04-20T08:00:00Z", cardData: { params: "7B" } },
    { id: "meta-llama/Llama-3.2-3B-Instruct", pipeline_tag: "text-generation", downloads: 22000000, likes: 38500, library_name: "transformers", tags: ["3B", "pytorch"], lastModified: "2025-05-30T10:00:00Z", cardData: { params: "3B" } },
    { id: "cognitivecomputations/dolphin-2.9.1-llama-3.1-8b", pipeline_tag: "text-generation", downloads: 6800000, likes: 7200, library_name: "transformers", tags: ["8B", "pytorch"], lastModified: "2025-04-15T11:00:00Z", cardData: { params: "8B" } },
    { id: "teknium/OpenHermes-2.5-Mistral-7B", pipeline_tag: "text-generation", downloads: 9200000, likes: 11500, library_name: "transformers", tags: ["7B", "pytorch"], lastModified: "2025-03-20T09:00:00Z", cardData: { params: "7B" } },
    { id: "Intel/neural-chat-7b-v3-3", pipeline_tag: "text-generation", downloads: 4500000, likes: 6200, library_name: "transformers", tags: ["7B", "pytorch"], lastModified: "2025-02-18T08:00:00Z", cardData: { params: "7B" } },
    { id: "microsoft/Orca-2-13b", pipeline_tag: "text-generation", downloads: 7800000, likes: 9800, library_name: "transformers", tags: ["13B", "pytorch"], lastModified: "2025-03-10T10:00:00Z", cardData: { params: "13B" } },
    { id: "upstage/SOLAR-10.7B-Instruct-v1.0", pipeline_tag: "text-generation", downloads: 3400000, likes: 5400, library_name: "transformers", tags: ["11B", "pytorch"], lastModified: "2025-02-25T09:00:00Z", cardData: { params: "11B" } },
    { id: "google/paligemma2-3b-mix-224", pipeline_tag: "image-text-to-text", downloads: 5200000, likes: 8900, library_name: "transformers", tags: ["3B", "pytorch"], lastModified: "2025-05-05T09:00:00Z", cardData: { params: "3B" } },
    { id: "stabilityai/stable-diffusion-xl-base-1.0", pipeline_tag: "text-to-image", downloads: 35000000, likes: 28500, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-04-10T08:00:00Z" },
    { id: "CompVis/stable-diffusion-v1-4", pipeline_tag: "text-to-image", downloads: 52000000, likes: 18200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2024-08-15T07:00:00Z" },
    { id: "lllyasviel/ControlNet-v1-1", pipeline_tag: "text-to-image", downloads: 18000000, likes: 14200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-03-05T08:00:00Z" },
    { id: "runwayml/stable-diffusion-inpainting", pipeline_tag: "image-to-image", downloads: 25000000, likes: 8900, library_name: "diffusers", tags: ["pytorch"], lastModified: "2024-11-20T10:00:00Z" },
    { id: "deepset/roberta-base-squad2", pipeline_tag: "question-answering", downloads: 32000000, likes: 2100, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-10T08:00:00Z", cardData: { params: "110M" } },
    { id: "distilbert/distilbert-base-uncased-distilled-squad", pipeline_tag: "question-answering", downloads: 28000000, likes: 1800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-07-05T10:00:00Z", cardData: { params: "67M" } },
    { id: "google-bert/bert-large-uncased", pipeline_tag: "fill-mask", downloads: 45000000, likes: 1900, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-05-15T08:00:00Z", cardData: { params: "340M" } },
    { id: "albert/albert-base-v2", pipeline_tag: "fill-mask", downloads: 12000000, likes: 800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-20T07:00:00Z", cardData: { params: "12M" } },
    { id: "t5-base", pipeline_tag: "translation", downloads: 38000000, likes: 3200, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-04-10T08:00:00Z", cardData: { params: "220M" } },
    { id: "facebook/bart-large-mnli", pipeline_tag: "zero-shot-classification", downloads: 22000000, likes: 1500, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-01T09:00:00Z", cardData: { params: "406M" } },
    { id: "typeform/distilbert-base-uncased-mnli", pipeline_tag: "zero-shot-classification", downloads: 15000000, likes: 900, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-07-15T10:00:00Z", cardData: { params: "67M" } },
    { id: "valhalla/bart-large-sst2", pipeline_tag: "text-classification", downloads: 8000000, likes: 600, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-01T08:00:00Z", cardData: { params: "406M" } },
    { id: "cardiffnlp/twitter-roberta-base-sentiment-latest", pipeline_tag: "text-classification", downloads: 18000000, likes: 1200, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-20T07:00:00Z", cardData: { params: "125M" } },
    { id: "bert-base-uncased", pipeline_tag: "fill-mask", downloads: 75000000, likes: 4500, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-03-15T10:00:00Z", cardData: { params: "110M" } },
    { id: "gpt2-medium", pipeline_tag: "text-generation", downloads: 28000000, likes: 1800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-05-20T08:00:00Z", cardData: { params: "355M" } },
    { id: "gpt2-large", pipeline_tag: "text-generation", downloads: 18000000, likes: 1400, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-05-22T09:00:00Z", cardData: { params: "774M" } },
    { id: "microsoft/DialoGPT-medium", pipeline_tag: "text-generation", downloads: 12000000, likes: 900, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-04-18T08:00:00Z", cardData: { params: "355M" } },
    { id: "EleutherAI/gpt-neo-1.3B", pipeline_tag: "text-generation", downloads: 15000000, likes: 2200, library_name: "transformers", tags: ["1.3B", "pytorch"], lastModified: "2024-06-10T10:00:00Z", cardData: { params: "1.3B" } },
    { id: "EleutherAI/gpt-j-6B", pipeline_tag: "text-generation", downloads: 12000000, likes: 2800, library_name: "transformers", tags: ["6B", "pytorch"], lastModified: "2024-07-05T08:00:00Z", cardData: { params: "6B" } },
    { id: "Salesforce/blip-image-captioning-base", pipeline_tag: "image-to-text", downloads: 14000000, likes: 1200, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-12T09:00:00Z", cardData: { params: "232M" } },
    { id: "nlpconnect/vit-gpt2-image-captioning", pipeline_tag: "image-to-text", downloads: 9000000, likes: 800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-09-05T07:00:00Z" },
    { id: "google/vit-base-patch16-224", pipeline_tag: "image-classification", downloads: 25000000, likes: 1800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-20T08:00:00Z", cardData: { params: "86M" } },
    { id: "microsoft/resnet-50", pipeline_tag: "image-classification", downloads: 32000000, likes: 2100, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-05-10T07:00:00Z", cardData: { params: "25M" } },
    { id: "facebook/detr-resnet-50", pipeline_tag: "object-detection", downloads: 15000000, likes: 1400, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-07-22T08:00:00Z", cardData: { params: "41M" } },
    { id: "openai/whisper-large-v3", pipeline_tag: "automatic-speech-recognition", downloads: 45000000, likes: 6200, library_name: "transformers", tags: ["pytorch"], lastModified: "2025-04-15T10:00:00Z", cardData: { params: "1.5B" } },
    { id: "openai/whisper-base", pipeline_tag: "automatic-speech-recognition", downloads: 38000000, likes: 3400, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-10-01T08:00:00Z", cardData: { params: "74M" } },
    { id: "facebook/wav2vec2-base-960h", pipeline_tag: "automatic-speech-recognition", downloads: 18000000, likes: 1500, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-05T09:00:00Z", cardData: { params: "95M" } },
    { id: "espnet/kan-bayashi_ljspeech_vits", pipeline_tag: "text-to-speech", downloads: 8000000, likes: 600, library_name: "espnet", tags: ["pytorch"], lastModified: "2024-09-15T08:00:00Z" },
    { id: "suno/bark-small", pipeline_tag: "text-to-speech", downloads: 12000000, likes: 1800, library_name: "transformers", tags: ["pytorch"], lastModified: "2025-01-10T10:00:00Z" },
    { id: "suno/bark", pipeline_tag: "text-to-speech", downloads: 8000000, likes: 2400, library_name: "transformers", tags: ["pytorch"], lastModified: "2025-01-12T09:00:00Z" },
    { id: "facebook/musicgen-small", pipeline_tag: "text-to-audio", downloads: 5800000, likes: 3200, library_name: "transformers", tags: ["pytorch"], lastModified: "2025-02-20T08:00:00Z" },
    { id: "microsoft/speecht5_tts", pipeline_tag: "text-to-speech", downloads: 6500000, likes: 900, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-11-15T10:00:00Z" },
    { id: "impira/layoutlm-document-qa", pipeline_tag: "document-question-answering", downloads: 7200000, likes: 800, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-10-20T07:00:00Z" },
    { id: "naver-clova-ix/donut-base", pipeline_tag: "document-question-answering", downloads: 4800000, likes: 500, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-11-01T08:00:00Z" },
    { id: "deepset/bert-base-cased-squad2", pipeline_tag: "question-answering", downloads: 25000000, likes: 1600, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-20T09:00:00Z", cardData: { params: "110M" } },
    { id: "allenai/longformer-base-4096", pipeline_tag: "fill-mask", downloads: 5000000, likes: 700, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-07-10T08:00:00Z", cardData: { params: "110M" } },
    { id: "roberta-large-mnli", pipeline_tag: "zero-shot-classification", downloads: 6000000, likes: 500, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-15T10:00:00Z", cardData: { params: "355M" } },
    { id: "nvidia/mit-b0", pipeline_tag: "image-segmentation", downloads: 8000000, likes: 600, library_name: "timm", tags: ["pytorch"], lastModified: "2024-09-01T08:00:00Z" },
    { id: "microsoft/beit-base-patch16-224-pt22k-ft22k", pipeline_tag: "image-classification", downloads: 4000000, likes: 400, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-08-10T07:00:00Z" },
    { id: "facebook/convnext-base-224-22k-1k", pipeline_tag: "image-classification", downloads: 3500000, likes: 350, library_name: "timm", tags: ["pytorch"], lastModified: "2024-09-15T08:00:00Z" },
    { id: "google/efficientnet-b7", pipeline_tag: "image-classification", downloads: 6000000, likes: 500, library_name: "timm", tags: ["pytorch"], lastModified: "2024-08-25T07:00:00Z" },
    { id: "Zo3i/sdxl-base-1.0-fp16", pipeline_tag: "text-to-image", downloads: 2500000, likes: 300, library_name: "diffusers", tags: ["pytorch"], lastModified: "2024-12-10T08:00:00Z" },
    { id: "warp-diffusion/wuerstchen", pipeline_tag: "text-to-image", downloads: 3200000, likes: 400, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-01-05T09:00:00Z" },
    { id: "ByteDance/SDXL-Lightning", pipeline_tag: "text-to-image", downloads: 8500000, likes: 5200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-02-28T08:00:00Z" },
    { id: "segmind/SSD-1B", pipeline_tag: "text-to-image", downloads: 4000000, likes: 800, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-03-10T10:00:00Z" },
    { id: "prompthero/openjourney-v4", pipeline_tag: "text-to-image", downloads: 12000000, likes: 4200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-01-20T08:00:00Z" },
    { id: "dreamshaper/dreamshaper-8", pipeline_tag: "text-to-image", downloads: 15000000, likes: 5800, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-03-15T09:00:00Z" },
    { id: "SG161222/Realistic_Vision_V5.1", pipeline_tag: "text-to-image", downloads: 18000000, likes: 6200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-02-10T08:00:00Z" },
    { id: "lykon/dreamshaper-xl-1-0", pipeline_tag: "text-to-image", downloads: 8000000, likes: 3200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-03-20T10:00:00Z" },
  ],
  ollama: [
    { id: "llama3.3:70b", pipeline_tag: "text-generation", downloads: 4500000, likes: 28400, library_name: "Meta", tags: ["70B"], lastModified: "2025-05-20T10:00:00Z" },
    { id: "mistral:large-2", pipeline_tag: "text-generation", downloads: 3200000, likes: 19200, library_name: "Mistral", tags: ["123B"], lastModified: "2025-04-30T08:00:00Z" },
    { id: "qwen3:8b", pipeline_tag: "text-generation", downloads: 2100000, likes: 9800, library_name: "Qwen", tags: ["8B"], lastModified: "2025-05-22T12:00:00Z" },
    { id: "gemma4:26b", pipeline_tag: "text-generation", downloads: 1800000, likes: 7200, library_name: "Google", tags: ["26B"], lastModified: "2025-05-18T09:00:00Z" },
    { id: "deepseek-r1:671b", pipeline_tag: "text-generation", downloads: 5600000, likes: 45100, library_name: "DeepSeek", tags: ["671B"], lastModified: "2025-05-12T14:00:00Z" },
    { id: "llama3.2:11b-vision", pipeline_tag: "image-text-to-text", downloads: 2800000, likes: 15300, library_name: "Meta", tags: ["11B"], lastModified: "2025-05-25T10:00:00Z" },
    { id: "nomic-embed-text:v1.5", pipeline_tag: "feature-extraction", downloads: 890000, likes: 3400, library_name: "Nomic", tags: ["137M"], lastModified: "2025-03-10T08:00:00Z" },
    { id: "mistral:7b", pipeline_tag: "text-generation", downloads: 12000000, likes: 38700, library_name: "Mistral", tags: ["7B"], lastModified: "2024-12-15T10:00:00Z" },
    { id: "llama3.1:8b", pipeline_tag: "text-generation", downloads: 18500000, likes: 56200, library_name: "Meta", tags: ["8B"], lastModified: "2025-01-20T08:00:00Z" },
    { id: "codellama:34b", pipeline_tag: "text-generation", downloads: 4800000, likes: 18200, library_name: "Meta", tags: ["34B"], lastModified: "2025-02-10T09:00:00Z" },
    { id: "phi3:14b", pipeline_tag: "text-generation", downloads: 3200000, likes: 12400, library_name: "Microsoft", tags: ["14B"], lastModified: "2025-03-05T11:00:00Z" },
    { id: "mixtral:8x22b", pipeline_tag: "text-generation", downloads: 2900000, likes: 11200, library_name: "Mistral", tags: ["141B"], lastModified: "2025-04-08T09:00:00Z" },
    { id: "qwen2.5:7b", pipeline_tag: "text-generation", downloads: 5100000, likes: 14500, library_name: "Qwen", tags: ["7B"], lastModified: "2025-04-15T10:00:00Z" },
    { id: "command-r-plus:104b", pipeline_tag: "text-generation", downloads: 1400000, likes: 5800, library_name: "Cohere", tags: ["104B"], lastModified: "2025-04-12T14:00:00Z" },
    { id: "stable-diffusion-3.5:large", pipeline_tag: "text-to-image", downloads: 3800000, likes: 16200, library_name: "Stability AI", tags: ["8B"], lastModified: "2025-05-14T10:00:00Z" },
    { id: "llava:13b", pipeline_tag: "image-text-to-text", downloads: 4200000, likes: 15800, library_name: "LLaVA", tags: ["13B"], lastModified: "2025-01-25T08:00:00Z" },
    { id: "neural-chat:7b", pipeline_tag: "text-generation", downloads: 1800000, likes: 6200, library_name: "Intel", tags: ["7B"], lastModified: "2025-02-18T09:00:00Z" },
    { id: "dolphin-mixtral:8x7b", pipeline_tag: "text-generation", downloads: 3500000, likes: 10800, library_name: "Cognitive Computations", tags: ["56B"], lastModified: "2025-01-10T11:00:00Z" },
    { id: "yi:34b", pipeline_tag: "text-generation", downloads: 1200000, likes: 4200, library_name: "01.AI", tags: ["34B"], lastModified: "2025-03-20T08:00:00Z" },
    { id: "orca-mini:7b", pipeline_tag: "text-generation", downloads: 2900000, likes: 7800, library_name: "Microsoft", tags: ["7B"], lastModified: "2024-11-20T10:00:00Z" },
  ],
  replicate: [
    { id: "black-forest-labs/flux-schnell", pipeline_tag: "text-to-image", downloads: 25000000, likes: 48200, library_name: "Black Forest Labs", tags: ["image"], lastModified: "2025-05-22T16:00:00Z" },
    { id: "stability-ai/sdxl", pipeline_tag: "text-to-image", downloads: 45000000, likes: 62500, library_name: "Stability AI", tags: ["image"], lastModified: "2025-04-15T10:00:00Z" },
    { id: "meta/llama-3.3-70b", pipeline_tag: "text-generation", downloads: 18000000, likes: 35100, library_name: "Meta", tags: ["70B", "text"], lastModified: "2025-05-20T10:00:00Z" },
    { id: "mistralai/mixtral-8x22b", pipeline_tag: "text-generation", downloads: 8500000, likes: 18200, library_name: "Mistral", tags: ["141B", "text"], lastModified: "2025-04-08T09:00:00Z" },
    { id: "replicate/florence-2-large", pipeline_tag: "image-text-to-text", downloads: 3200000, likes: 8900, library_name: "Microsoft", tags: ["vision"], lastModified: "2025-05-10T14:00:00Z" },
    { id: "tencentarc/photomaker", pipeline_tag: "text-to-image", downloads: 6800000, likes: 14200, library_name: "TencentARC", tags: ["image"], lastModified: "2025-04-20T11:00:00Z" },
    { id: "cjwbw/rembg", pipeline_tag: "image-segmentation", downloads: 12000000, likes: 22100, library_name: "RemBG", tags: ["image"], lastModified: "2025-03-15T08:00:00Z" },
    { id: "meta/musicgen", pipeline_tag: "text-to-audio", downloads: 5200000, likes: 11800, library_name: "Meta", tags: ["audio"], lastModified: "2025-02-28T09:00:00Z" },
    { id: "nvidia/cosmos-1", pipeline_tag: "text-to-video", downloads: 2100000, likes: 7200, library_name: "NVIDIA", tags: ["video"], lastModified: "2025-05-05T12:00:00Z" },
    { id: "fofr/audio-to-waveform", pipeline_tag: "audio-classification", downloads: 1800000, likes: 3400, library_name: "fofr", tags: ["audio"], lastModified: "2025-03-22T10:00:00Z" },
  ],
  openrouter: [
    { id: "openai/gpt-4o", pipeline_tag: "text-generation", downloads: 38000000, likes: 85200, library_name: "OpenAI", tags: ["proprietary"], lastModified: "2025-05-25T10:00:00Z" },
    { id: "anthropic/claude-3.5-sonnet", pipeline_tag: "text-generation", downloads: 32000000, likes: 72100, library_name: "Anthropic", tags: ["proprietary"], lastModified: "2025-05-24T09:00:00Z" },
    { id: "google/gemini-2.0-pro", pipeline_tag: "text-generation", downloads: 28000000, likes: 64300, library_name: "Google", tags: ["proprietary"], lastModified: "2025-05-23T08:00:00Z" },
    { id: "meta-llama/llama-3.3-70b-instruct", pipeline_tag: "text-generation", downloads: 15000000, likes: 35100, library_name: "Meta", tags: ["open"], lastModified: "2025-05-20T10:00:00Z" },
    { id: "mistralai/mistral-large-2", pipeline_tag: "text-generation", downloads: 8500000, likes: 18200, library_name: "Mistral", tags: ["open"], lastModified: "2025-04-28T08:00:00Z" },
    { id: "deepseek/deepseek-chat", pipeline_tag: "text-generation", downloads: 12000000, likes: 28400, library_name: "DeepSeek", tags: ["open"], lastModified: "2025-05-12T14:00:00Z" },
    { id: "microsoft/phi-4", pipeline_tag: "text-generation", downloads: 5200000, likes: 12400, library_name: "Microsoft", tags: ["open"], lastModified: "2025-05-08T09:00:00Z" },
    { id: "qwen/qwen3-8b-chat", pipeline_tag: "text-generation", downloads: 4800000, likes: 9800, library_name: "Qwen", tags: ["open"], lastModified: "2025-05-22T12:00:00Z" },
    { id: "cohere/command-r-plus", pipeline_tag: "text-generation", downloads: 3100000, likes: 6100, library_name: "Cohere", tags: ["open"], lastModified: "2025-04-12T14:00:00Z" },
    { id: "x-ai/grok-2", pipeline_tag: "text-generation", downloads: 9800000, likes: 21400, library_name: "xAI", tags: ["proprietary"], lastModified: "2025-05-18T10:00:00Z" },
  ],
  local: [
    { id: "llama.cpp: Llama-3.3-70B-Instruct-Q4_K_M", pipeline_tag: "text-generation", downloads: 8900000, likes: 42100, library_name: "llama.cpp", tags: ["gguf", "70B"], lastModified: "2025-05-20T10:00:00Z" },
    { id: "MLX: Mistral-Large-2-4bit", pipeline_tag: "text-generation", downloads: 3200000, likes: 18400, library_name: "MLX", tags: ["mlx", "123B"], lastModified: "2025-04-30T08:00:00Z" },
    { id: "LM Studio: Qwen3-8B-Instruct", pipeline_tag: "text-generation", downloads: 5600000, likes: 12500, library_name: "LM Studio", tags: ["lm-studio", "8B"], lastModified: "2025-05-22T12:00:00Z" },
    { id: "GPT4All: DeepSeek-R1-Distill-Qwen-7B", pipeline_tag: "text-generation", downloads: 2800000, likes: 9800, library_name: "GPT4All", tags: ["gpt4all", "7B"], lastModified: "2025-05-14T09:00:00Z" },
    { id: "Ollama: qwen3-8b", pipeline_tag: "text-generation", downloads: 4200000, likes: 14200, library_name: "Ollama", tags: ["ollama", "8B"], lastModified: "2025-05-22T12:00:00Z" },
    { id: "llama.cpp: nomic-embed-text-v1.5-Q4_K_M", pipeline_tag: "feature-extraction", downloads: 1200000, likes: 3400, library_name: "llama.cpp", tags: ["gguf", "137M"], lastModified: "2025-03-10T08:00:00Z" },
    { id: "LM Studio: nomic-embed-text-v1.5", pipeline_tag: "feature-extraction", downloads: 890000, likes: 2100, library_name: "LM Studio", tags: ["lm-studio", "137M"], lastModified: "2025-03-12T10:00:00Z" },
    { id: "Ollama: nomic-embed-text", pipeline_tag: "feature-extraction", downloads: 2100000, likes: 4800, library_name: "Ollama", tags: ["ollama", "137M"], lastModified: "2025-03-15T09:00:00Z" },
    { id: "llama.cpp: Llama-3.2-11B-Vision-Q5_K_M", pipeline_tag: "image-text-to-text", downloads: 1800000, likes: 8200, library_name: "llama.cpp", tags: ["gguf", "11B"], lastModified: "2025-05-25T10:00:00Z" },
    { id: "MLX: Llama-3.2-11B-Vision-4bit", pipeline_tag: "image-text-to-text", downloads: 980000, likes: 4500, library_name: "MLX", tags: ["mlx", "11B"], lastModified: "2025-05-25T10:00:00Z" },
  ],
};

// ── All HuggingFace Tasks (50+ real tasks) ──
const TASK_DOMAINS = [
  { name: "Multimodal", color: "text-fuchsia-600", bgColor: "bg-fuchsia-50", borderColor: "border-fuchsia-200", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Computer Vision", color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Natural Language Processing", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200", icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { name: "Audio & Speech", color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Tabular & Forecasting", color: "text-cyan-600", bgColor: "bg-cyan-50", borderColor: "border-cyan-200", icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { name: "Reinforcement Learning", color: "text-green-600", bgColor: "bg-green-50", borderColor: "border-green-200", icon: <Brain className="w-3.5 h-3.5" /> },
  { name: "Other", color: "text-gray-500", bgColor: "bg-gray-100", borderColor: "border-gray-200", icon: <Cpu className="w-3.5 h-3.5" /> },
];

// Complete task list matching HuggingFace's actual task taxonomy (~55 tasks)
const ALL_TASKS: { name: string; domain: string; pipelineTag: string; count: string; icon: React.ReactNode }[] = [
  // Multimodal
  { name: "Any-to-Any", domain: "Multimodal", pipelineTag: "any-to-any", count: "12k", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Image-Text-to-Text", domain: "Multimodal", pipelineTag: "image-text-to-text", count: "48k", icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { name: "Image-Text-to-Image", domain: "Multimodal", pipelineTag: "image-text-to-image", count: "3k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Image-Text-to-Video", domain: "Multimodal", pipelineTag: "image-text-to-video", count: "800", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Visual Question Answering", domain: "Multimodal", pipelineTag: "visual-question-answering", count: "1.5k", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Document Question Answering", domain: "Multimodal", pipelineTag: "document-question-answering", count: "2k", icon: <FileText className="w-3.5 h-3.5" /> },
  { name: "Video-Text-to-Text", domain: "Multimodal", pipelineTag: "video-text-to-text", count: "500", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Visual Document Retrieval", domain: "Multimodal", pipelineTag: "visual-document-retrieval", count: "300", icon: <Search className="w-3.5 h-3.5" /> },
  // Computer Vision
  { name: "Image Classification", domain: "Computer Vision", pipelineTag: "image-classification", count: "25k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Object Detection", domain: "Computer Vision", pipelineTag: "object-detection", count: "6k", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Image Segmentation", domain: "Computer Vision", pipelineTag: "image-segmentation", count: "4k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Text-to-Image", domain: "Computer Vision", pipelineTag: "text-to-image", count: "22k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Image-to-Text", domain: "Computer Vision", pipelineTag: "image-to-text", count: "18k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Image-to-Image", domain: "Computer Vision", pipelineTag: "image-to-image", count: "8k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Image-to-Video", domain: "Computer Vision", pipelineTag: "image-to-video", count: "1.2k", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Depth Estimation", domain: "Computer Vision", pipelineTag: "depth-estimation", count: "1.5k", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Unconditional Image Generation", domain: "Computer Vision", pipelineTag: "unconditional-image-generation", count: "2k", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Video Classification", domain: "Computer Vision", pipelineTag: "video-classification", count: "1k", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Text-to-Video", domain: "Computer Vision", pipelineTag: "text-to-video", count: "1.2k", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Zero-Shot Image Classification", domain: "Computer Vision", pipelineTag: "zero-shot-image-classification", count: "3k", icon: <Zap className="w-3.5 h-3.5" /> },
  { name: "Mask Generation", domain: "Computer Vision", pipelineTag: "mask-generation", count: "800", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Zero-Shot Object Detection", domain: "Computer Vision", pipelineTag: "zero-shot-object-detection", count: "500", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Text-to-3D", domain: "Computer Vision", pipelineTag: "text-to-3d", count: "400", icon: <Activity className="w-3.5 h-3.5" /> },
  { name: "Image-to-3D", domain: "Computer Vision", pipelineTag: "image-to-3d", count: "300", icon: <ImageIcon className="w-3.5 h-3.5" /> },
  { name: "Image Feature Extraction", domain: "Computer Vision", pipelineTag: "image-feature-extraction", count: "2k", icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { name: "Keypoint Detection", domain: "Computer Vision", pipelineTag: "keypoint-detection", count: "600", icon: <Eye className="w-3.5 h-3.5" /> },
  { name: "Video-to-Video", domain: "Computer Vision", pipelineTag: "video-to-video", count: "200", icon: <Activity className="w-3.5 h-3.5" /> },
  // NLP
  { name: "Text Generation", domain: "Natural Language Processing", pipelineTag: "text-generation", count: "145k", icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { name: "Fill-Mask", domain: "Natural Language Processing", pipelineTag: "fill-mask", count: "12k", icon: <FileText className="w-3.5 h-3.5" /> },
  { name: "Text Classification", domain: "Natural Language Processing", pipelineTag: "text-classification", count: "30k", icon: <BookOpen className="w-3.5 h-3.5" /> },
  { name: "Token Classification", domain: "Natural Language Processing", pipelineTag: "token-classification", count: "5k", icon: <Hash className="w-3.5 h-3.5" /> },
  { name: "Question Answering", domain: "Natural Language Processing", pipelineTag: "question-answering", count: "18k", icon: <HelpCircle className="w-3.5 h-3.5" /> },
  { name: "Translation", domain: "Natural Language Processing", pipelineTag: "translation", count: "15k", icon: <Globe className="w-3.5 h-3.5" /> },
  { name: "Summarization", domain: "Natural Language Processing", pipelineTag: "summarization", count: "5k", icon: <FileText className="w-3.5 h-3.5" /> },
  { name: "Feature Extraction", domain: "Natural Language Processing", pipelineTag: "feature-extraction", count: "4k", icon: <Zap className="w-3.5 h-3.5" /> },
  { name: "Sentence Similarity", domain: "Natural Language Processing", pipelineTag: "sentence-similarity", count: "3k", icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { name: "Text Ranking", domain: "Natural Language Processing", pipelineTag: "text-ranking", count: "200", icon: <Hash className="w-3.5 h-3.5" /> },
  { name: "Zero-Shot Classification", domain: "Natural Language Processing", pipelineTag: "zero-shot-classification", count: "1.5k", icon: <Zap className="w-3.5 h-3.5" /> },
  { name: "Table Question Answering", domain: "Natural Language Processing", pipelineTag: "table-question-answering", count: "500", icon: <BarChart3 className="w-3.5 h-3.5" /> },
  // Audio
  { name: "Text-to-Speech", domain: "Audio & Speech", pipelineTag: "text-to-speech", count: "4.5k", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Text-to-Audio", domain: "Audio & Speech", pipelineTag: "text-to-audio", count: "2k", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Automatic Speech Recognition", domain: "Audio & Speech", pipelineTag: "automatic-speech-recognition", count: "8k", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Audio-to-Audio", domain: "Audio & Speech", pipelineTag: "audio-to-audio", count: "800", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Audio Classification", domain: "Audio & Speech", pipelineTag: "audio-classification", count: "1.2k", icon: <Music className="w-3.5 h-3.5" /> },
  { name: "Voice Activity Detection", domain: "Audio & Speech", pipelineTag: "voice-activity-detection", count: "400", icon: <Music className="w-3.5 h-3.5" /> },
  // Tabular
  { name: "Tabular Classification", domain: "Tabular & Forecasting", pipelineTag: "tabular-classification", count: "800", icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { name: "Tabular Regression", domain: "Tabular & Forecasting", pipelineTag: "tabular-regression", count: "600", icon: <TrendingUp className="w-3.5 h-3.5" /> },
  { name: "Time Series Forecasting", domain: "Tabular & Forecasting", pipelineTag: "time-series-forecasting", count: "500", icon: <TrendingUp className="w-3.5 h-3.5" /> },
  // RL
  { name: "Reinforcement Learning", domain: "Reinforcement Learning", pipelineTag: "reinforcement-learning", count: "1k", icon: <Brain className="w-3.5 h-3.5" /> },
  // Other
  { name: "Robotics", domain: "Other", pipelineTag: "robotics", count: "300", icon: <Brain className="w-3.5 h-3.5" /> },
  { name: "Graph Machine Learning", domain: "Other", pipelineTag: "graph-ml", count: "400", icon: <Activity className="w-3.5 h-3.5" /> },
];

const LIBRARIES = [
  "PyTorch", "TensorFlow", "JAX", "Safetensors", "Transformers", "PEFT",
  "GGUF", "Diffusers", "ONNX", "sentence-transformers", "MLX", "Keras",
  "timm", "OpenVINO", "Flair", "spaCy", "fastText", "Scikit-learn", "OpenCLIP",
  "speechbrain", "Fairseq", "Stanza", "Llama.cpp", "ollama"
];

const APPS = [
  "vLLM", "llama.cpp", "MLX LM", "LM Studio", "Ollama", "Jan",
  "Draw Things", "LocalAI", "text-generation-webui", "KoboldCPP"
];

const INFERENCE_PROVIDERS = [
  "Groq", "Novita", "Cerebras", "SambaNova", "Nscale", "fal",
  "Hyperbolic", "Together AI", "Fireworks", "Replicate", "Banana"
];

const LANGUAGES = [
  "en", "zh", "fr", "de", "es", "ja", "ko", "ru", "ar", "pt",
  "it", "nl", "pl", "tr", "vi", "th", "hi", "bn", "uk", "el"
];

const LICENSES = [
  "apache-2.0", "mit", "openrail", "cc-by-nc-4.0", "gemma", "llama3",
  "llama2", "cc-by-4.0", "gpl-3.0", "bsd-3-clause", "agpl-3.0", "other"
];

const SORT_OPTIONS = [
  { value: "downloads", label: "Most Downloads", icon: <Download className="w-3 h-3" /> },
  { value: "likes", label: "Most Likes", icon: <Heart className="w-3 h-3" /> },
  { value: "updated", label: "Recently Updated", icon: <Clock className="w-3 h-3" /> },
  { value: "trending", label: "Trending", icon: <TrendingUp className="w-3 h-3" /> },
  { value: "name", label: "Name (A-Z)", icon: <Hash className="w-3 h-3" /> },
];

const PAGE_SIZE_OPTIONS = [50, 100, 200];

// Build domain-based categories from ALL_TASKS
const MODEL_TASK_CATEGORIES = TASK_DOMAINS.map(domain => ({
  name: domain.name,
  color: domain.color,
  bgColor: domain.bgColor,
  borderColor: domain.borderColor,
  icon: domain.icon,
  tasks: ALL_TASKS.filter(t => t.domain === domain.name).map(t => t.name)
}));

const CATEGORY_COLORS: Record<string, string> = Object.fromEntries(
  TASK_DOMAINS.map(d => [d.name, d.color])
);

// ── Helpers ──
function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return "today";
  if (diff === 1) return "1 day ago";
  if (diff < 30) return `${diff} days ago`;
  if (diff < 365) return `${Math.floor(diff / 30)} months ago`;
  return `${Math.floor(diff / 365)} years ago`;
}

function extractSize(id: string, tags?: string[]): string | null {
  if (!tags) return null;
  const sizeTag = tags.find(t => /^\d+(\.\d+)?[BKMB]/.test(t));
  if (sizeTag) return sizeTag;
  const match = id.match(/-(\d+[BKMB])/);
  return match ? match[1] : null;
}

function getPipelineTag(task: string): string {
  return task.toLowerCase().replace(/\s+/g, "-");
}

function getTaskIcon(task: string) {
  const t = task.toLowerCase();
  if (t.includes("generation") || t.includes("llm")) return <MessageSquare className="w-3 h-3" />;
  if (t.includes("image") || t.includes("vision") || t.includes("object")) return <ImageIcon className="w-3 h-3" />;
  if (t.includes("similarity") || t.includes("embedding")) return <BarChart3 className="w-3 h-3" />;
  if (t.includes("mask") || t.includes("classification")) return <BookOpen className="w-3 h-3" />;
  if (t.includes("audio") || t.includes("speech")) return <Music className="w-3 h-3" />;
  if (t.includes("feature") || t.includes("extraction")) return <Zap className="w-3 h-3" />;
  if (t.includes("translation") || t.includes("translation")) return <Globe className="w-3 h-3" />;
  if (t.includes("question") || t.includes("qa")) return <HelpCircle className="w-3 h-3" />;
  if (t.includes("ranking") || t.includes("rank")) return <Hash className="w-3 h-3" />;
  if (t.includes("forecasting") || t.includes("tabular") || t.includes("time")) return <TrendingUp className="w-3 h-3" />;
  if (t.includes("reinforcement") || t.includes("robotics")) return <Brain className="w-3 h-3" />;
  return <Cpu className="w-3 h-3" />;
}



function getModelCardGradient(modelId: string): string {
  const id = modelId.toLowerCase();
  if (id.includes("llama") || id.includes("meta")) return "from-blue-100 via-indigo-50 to-purple-100";
  if (id.includes("mistral") || id.includes("mixtral")) return "from-cyan-100 via-teal-50 to-green-100";
  if (id.includes("qwen")) return "from-rose-100 via-orange-50 to-amber-100";
  if (id.includes("gemma") || id.includes("google")) return "from-violet-100 via-purple-50 to-fuchsia-100";
  if (id.includes("deepseek")) return "from-green-100 via-emerald-50 to-teal-100";
  if (id.includes("gpt") || id.includes("openai")) return "from-gray-100 via-slate-50 to-zinc-100";
  if (id.includes("claude") || id.includes("anthropic")) return "from-amber-100 via-yellow-50 to-orange-100";
  if (id.includes("diffusion") || id.includes("flux") || id.includes("stable")) return "from-pink-100 via-rose-50 to-purple-100";
  if (id.includes("bert") || id.includes("roberta") || id.includes("distilbert")) return "from-blue-100 via-sky-50 to-cyan-100";
  if (id.includes("clip")) return "from-indigo-100 via-blue-50 to-violet-100";
  if (id.includes("whisper") || id.includes("speech") || id.includes("kokoro")) return "from-amber-100 via-orange-50 to-red-100";
  if (id.includes("nomic") || id.includes("bge") || id.includes("sentence")) return "from-teal-100 via-cyan-50 to-sky-100";
  if (id.includes("chronos") || id.includes("forecast")) return "from-slate-100 via-gray-50 to-zinc-100";
  if (id.includes("gpt4all") || id.includes("ollama") || id.includes("mlx") || id.includes("lm studio") || id.includes("llama.cpp")) return "from-green-100 via-emerald-50 to-lime-100";
  return "from-gray-100 via-gray-50 to-gray-100";
}

// ── Component ──
export default function HuggingFaceBrowser() {
  const navigate = useNavigate();
  const resultsRef = useRef<HTMLDivElement>(null);

  // View & Source
  const [view, setView] = useState<"grid" | "list">("grid");
  const [modelSource, setModelSource] = useState("huggingface");

  // Models state
  const [models, setModels] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedTask, setSelectedTask] = useState("");
  const [selectedLibrary, setSelectedLibrary] = useState("");
  const [selectedLicense, setSelectedLicense] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [sort, setSort] = useState("downloads");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(100);
  const [goToPageInput, setGoToPageInput] = useState("");

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string>("Natural Language Processing");

  // Dropdowns
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showPageSizeDropdown, setShowPageSizeDropdown] = useState(false);

  // Stats
  const [fetchTime, setFetchTime] = useState(0);
  const [useSampleData, setUseSampleData] = useState(false);

  // Current source info
  const currentSource = MODEL_SOURCES.find(s => s.id === modelSource)!;

  // Remaining models count for "Load more" badge
  const remainingModels = Math.max(0, total - (page * pageSize));

  // ── Trending state ──
  const [trendingModels, setTrendingModels] = useState<any[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(false);

  // ── Fetch models ──
  const fetchModels = useCallback(async () => {
    // For non-HF sources or when using sample data
    if (modelSource !== "huggingface" || useSampleData) {
      setLoading(true);
      setError("");
      const startTime = Date.now();

      // Simulate loading delay
      await new Promise(r => setTimeout(r, 150 + Math.random() * 200));

      const allModels = SAMPLE_MODELS[modelSource] || SAMPLE_MODELS.huggingface;
      let filtered = [...allModels];

      // Apply search
      if (appliedSearch) {
        const q = appliedSearch.toLowerCase();
        filtered = filtered.filter(m =>
          m.id.toLowerCase().includes(q) ||
          (m.pipeline_tag || "").toLowerCase().includes(q) ||
          (m.library_name || "").toLowerCase().includes(q) ||
          (m.tags || []).some((t: string) => t.toLowerCase().includes(q))
        );
      }

      // Apply task filter
      if (selectedTask) {
        const tag = getPipelineTag(selectedTask);
        filtered = filtered.filter(m => (m.pipeline_tag || "").toLowerCase().includes(tag));
      }

      // Apply library filter
      if (selectedLibrary) {
        filtered = filtered.filter(m => (m.library_name || "").toLowerCase() === selectedLibrary.toLowerCase());
      }

      // Sort
      if (sort === "downloads") {
        filtered.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
      } else if (sort === "likes") {
        filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0));
      } else if (sort === "updated") {
        filtered.sort((a, b) => new Date(b.lastModified || 0).getTime() - new Date(a.lastModified || 0).getTime());
      } else if (sort === "name") {
        filtered.sort((a, b) => a.id.localeCompare(b.id));
      }

      const totalCount = filtered.length;
      setTotal(totalCount);
      setTotalPages(Math.max(1, Math.ceil(totalCount / pageSize)));

      const start = (page - 1) * pageSize;
      const paged = filtered.slice(start, start + pageSize);
      setModels(paged);
      setFetchTime(Date.now() - startTime);
      setLoading(false);
      return;
    }

    // HF API fetch
    setLoading(true);
    setError("");
    const startTime = Date.now();
    try {
      const params = new URLSearchParams();
      params.set("limit", String(pageSize));
      params.set("offset", String((page - 1) * pageSize));
      if (appliedSearch) params.set("search", appliedSearch);
      if (selectedTask) params.set("pipeline_tag", getPipelineTag(selectedTask));
      if (selectedLibrary) params.set("library", selectedLibrary);
      if (selectedLicense) params.set("license", selectedLicense);
      if (selectedLanguage) params.set("language", selectedLanguage);
      params.set("sort", sort);
      if (sort !== "name") params.set("direction", "-1");

      const url = `${HF_API}?${params.toString()}`;
      const res = await fetch(url, { headers: { "Accept": "application/json" } });
      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data: any[] = await res.json();
      const totalCount = res.headers.get("X-Total-Count");

      if (totalCount) {
        const count = parseInt(totalCount);
        setTotal(count);
        setTotalPages(Math.max(1, Math.ceil(count / pageSize)));
      } else {
        setTotal(data.length < pageSize ? (page - 1) * pageSize + data.length : (page * pageSize) + 1);
        setTotalPages(data.length < pageSize ? page : page + 1);
      }

      setModels(data || []);
      setFetchTime(Date.now() - startTime);
    } catch (e: any) {
      console.warn("HF API failed, falling back to sample data:", e.message);
      setError(`Could not reach HuggingFace API. Showing sample data instead.`);
      setUseSampleData(true);
      // Recursive call with sample data
      return;
    }
    setLoading(false);
  }, [page, appliedSearch, selectedTask, selectedLibrary, selectedLicense, selectedLanguage, sort, pageSize, modelSource, useSampleData]);

  // ── Fetch trending models (most downloaded, recently updated) ──
  const fetchTrending = useCallback(async () => {
    setTrendingLoading(true);
    try {
      // Try HF API first
      const params = new URLSearchParams();
      params.set("limit", "16");
      params.set("sort", "downloads");
      params.set("direction", "-1");
      const url = `${HF_API}?${params.toString()}`;
      const res = await fetch(url, { headers: { "Accept": "application/json" }, signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data: any[] = await res.json();
        setTrendingModels(data.slice(0, 12) || []);
        setTrendingLoading(false);
        return;
      }
    } catch {}
    // Fallback: get top 12 models from sample data sorted by downloads
    const allModels = [...(SAMPLE_MODELS.huggingface || [])];
    allModels.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    setTrendingModels(allModels.slice(0, 12));
    setTrendingLoading(false);
  }, []);

  useEffect(() => {
    fetchModels();
    fetchTrending();
  }, [fetchModels, fetchTrending]);

  // Auto-refresh trending every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTrending();
    }, 300000);
    return () => clearInterval(interval);
  }, [fetchTrending]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [pageSize, appliedSearch, selectedTask, selectedLibrary, selectedLicense, selectedLanguage, sort, modelSource]);

  // Scroll to top on page change
  useEffect(() => {
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [page]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowSortDropdown(false);
        setShowPageSizeDropdown(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleSearch = () => {
    setAppliedSearch(search);
    setPage(1);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleGoToPage = () => {
    const p = parseInt(goToPageInput);
    if (p >= 1 && p <= totalPages && totalPages <= 100000) {
      setPage(p);
      setGoToPageInput("");
    }
  };

  const clearFilters = () => {
    setSelectedTask(""); setSelectedLibrary(""); setSelectedLicense(""); setSelectedLanguage("");
    setAppliedSearch(""); setSearch(""); setPage(1); setSort("downloads");
  };

  const hasActiveFilters = !!(selectedTask || selectedLibrary || selectedLicense || selectedLanguage || appliedSearch);
  const activeFilterCount = [selectedTask, selectedLibrary, selectedLicense, selectedLanguage, appliedSearch].filter(Boolean).length;

  const sourceIcon = currentSource.id === "huggingface" ? <Heart className="w-3 h-3" /> :
    currentSource.id === "ollama" ? <Terminal className="w-3 h-3" /> :
    currentSource.id === "replicate" ? <Cloud className="w-3 h-3" /> :
    currentSource.id === "openrouter" ? <GitBranch className="w-3 h-3" /> :
    <Server className="w-3 h-3" />;

  // ── Pagination page numbers ──
  function renderPageNumbers() {
    if (totalPages > 10000) {
      // For extremely large page counts, show strategic pages
      const pages: (number | string)[] = [];
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(page + 1, totalPages - 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages > 1 ? totalPages : 1);
      return pages;
    }
    const pages: (number | string)[] = [];
    if (totalPages <= 9) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 4) pages.push("...");
      for (let i = Math.max(2, page - 2); i <= Math.min(totalPages - 1, page + 2); i++) {
        pages.push(i);
      }
      if (page < totalPages - 3) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }

  // ── Infer provider from model ID ──
  function inferProvider(id: string): string {
    const i = id.toLowerCase();
    const prefix = i.split("/")[0];
    // Primary: check author prefix (text before /)
    if (["openai", "openai-community"].includes(prefix)) return "openai";
    if (["anthropic"].includes(prefix)) return "anthropic";
    if (["google", "google-bert", "google-gemini", "google-gemma"].includes(prefix)) return "google";
    if (["deepseek", "deepseek-ai"].includes(prefix)) return "deepseek";
    if (["mistralai", "mistral"].includes(prefix)) return "mistral";
    if (["meta", "meta-llama"].includes(prefix)) return "meta";
    if (["cohere"].includes(prefix)) return "cohere";
    // Fallback: specific model name patterns (not generic architectures like "bert")
    if (i.includes("claude")) return "anthropic";
    if (i.includes("gemini") || i.includes("gemma")) return "google";
    if (i.includes("gpt-4") || i.includes("davinci") || i.includes("curie")) return "openai";
    if (i.includes("mixtral")) return "mistral";
    if (i.includes("command-r")) return "cohere";
    return "";
  }

  // ── Company-specific features ──
  function getCompanyFeaturesHF(provider: string): { id: string; label: string; desc: string; icon: React.ReactNode; bg: string; iconColor: string; action: () => void }[] {
    const p = provider.toLowerCase();
    if (p === "openai") {
      return [
        { id: "co-files", label: "Files (PDF/DOC/XLSX)", desc: "Attach documents", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => navigate(`/?q=Upload and analyze a PDF document`) },
        { id: "co-dalle", label: "DALL·E Image Gen", desc: "Generate images", icon: <ImagePlus className="w-3.5 h-3.5" />, bg: "bg-pink-50", iconColor: "text-pink-600", action: () => navigate(`/?q=Generate an image using DALL-E 3`) },
        { id: "co-data", label: "Data Analysis", desc: "Code interpreter", icon: <BarChart3 className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=Analyze data with code interpreter`) },
        { id: "co-search", label: "Web Search", desc: "Browse internet", icon: <Search className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Search the web`) },
        { id: "co-gpt", label: "Create Custom GPT", desc: "Tailored assistant", icon: <Settings className="w-3.5 h-3.5" />, bg: "bg-gray-100", iconColor: "text-gray-600", action: () => navigate(`/?q=How to create a custom GPT`) },
      ];
    }
    if (p === "anthropic") {
      return [
        { id: "co-docs", label: "Documents (PDF/TXT/CSV)", desc: "Upload large docs", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=Analyze this document with Claude`) },
        { id: "co-code-files", label: "Code Files (.py/.js)", desc: "Attach source code", icon: <Code2 className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Debug this code file`) },
        { id: "co-projects", label: "Projects (Knowledge)", desc: "Persistent context", icon: <BookOpen className="w-3.5 h-3.5" />, bg: "bg-indigo-50", iconColor: "text-indigo-600", action: () => navigate(`/?q=Create a Claude project with knowledge base`) },
        { id: "co-artifacts", label: "Artifacts", desc: "Live code preview", icon: <Monitor className="w-3.5 h-3.5" />, bg: "bg-cyan-50", iconColor: "text-cyan-600", action: () => navigate(`/?q=Create an interactive artifact`) },
      ];
    }
    if (p === "google") {
      return [
        { id: "co-drive", label: "Google Drive", desc: "Attach Docs & Sheets", icon: <Database className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => navigate(`/?q=Find and summarize a Google Doc`) },
        { id: "co-gmail", label: "@Gmail", desc: "Search emails", icon: <MessageSquare className="w-3.5 h-3.5" />, bg: "bg-red-50", iconColor: "text-red-600", action: () => navigate(`/?q=Summarize my recent emails`) },
        { id: "co-maps", label: "@Maps", desc: "Directions & places", icon: <Globe className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Show directions from A to B`) },
        { id: "co-youtube", label: "@YouTube", desc: "Search videos", icon: <Monitor className="w-3.5 h-3.5" />, bg: "bg-red-50", iconColor: "text-red-600", action: () => navigate(`/?q=Find a YouTube tutorial`) },
        { id: "co-gems", label: "Gems", desc: "Custom experts", icon: <Sparkles className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => navigate(`/?q=Create a custom Gemini Gem`) },
      ];
    }
    if (p === "deepseek") {
      return [
        { id: "co-file", label: "File Upload", desc: "Attach docs or code", icon: <Upload className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => navigate(`/?q=Analyze this file with DeepSeek`) },
        { id: "co-search", label: "Web Search", desc: "Toggle browsing", icon: <Search className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Search the web with DeepSeek`) },
        { id: "co-reason", label: "Reason (R1 Thinking)", desc: "Deep reasoning", icon: <Lightbulb className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=Solve this problem with DeepSeek R1`) },
      ];
    }
    return [];
  }

  // ── Model Actions Menu ──
  function ModelActionsMenu({ m, onClose }: { m: any; onClose: () => void }) {
    const id = m.id || "";
    const tag = (m.pipeline_tag || "").toLowerCase();
    const isTextGen = tag.includes("text-generation") || tag.includes("llm");
    const isImage = tag.includes("text-to-image") || tag.includes("image-to-image") || tag.includes("image");
    const isVision = tag.includes("image-text-to-text") || tag.includes("visual") || tag.includes("document-qa");
    const isAudio = tag.includes("audio") || tag.includes("speech") || tag.includes("asr");
    const provider = inferProvider(id);
    const companyOptions = getCompanyFeaturesHF(provider);

    const genericOptions = [
      { id: "ask", label: "Chat with Model", desc: "Ask questions and get responses", icon: <MessageSquare className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => navigate(`/?q=Tell me about ${id}`) },
      { id: "analyze", label: "Analyze Data", desc: "Upload & analyze with this model", icon: <BarChart3 className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => navigate(`/?q=Analyze this data using ${id}`) },
      { id: "code", label: "Generate Code", desc: "Write code using this model", icon: <Code2 className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Write code using ${id}`) },
      ...(isTextGen ? [{ id: "think", label: "Extended Thinking", desc: "Deep reasoning mode", icon: <Lightbulb className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=I need extended thinking on this using ${id}`) }] : []),
      ...(isImage ? [{ id: "image", label: "Generate Image", desc: "Create images from text", icon: <ImagePlus className="w-3.5 h-3.5" />, bg: "bg-pink-50", iconColor: "text-pink-600", action: () => navigate(`/?q=Generate an image of [your prompt] using ${id}`) }] : []),
      ...(isVision ? [{ id: "vision", label: "Analyze Image", desc: "Upload and analyze images", icon: <Eye className="w-3.5 h-3.5" />, bg: "bg-violet-50", iconColor: "text-violet-600", action: () => navigate(`/?q=Analyze this image using ${id}`) }] : []),
      ...(isAudio ? [{ id: "audio", label: "Transcribe Audio", desc: "Speech to text processing", icon: <Mic className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=Transcribe this audio using ${id}`) }] : []),
      { id: "compare", label: "Compare Models", desc: "Side-by-side evaluation", icon: <GitBranch className="w-3.5 h-3.5" />, bg: "bg-cyan-50", iconColor: "text-cyan-600", action: () => navigate(`/?q=Compare ${id} with other similar models`) },
      { id: "docs", label: "View Documentation", desc: "Browse on HuggingFace", icon: <HelpCircle className="w-3.5 h-3.5" />, bg: "bg-gray-50", iconColor: "text-gray-600", action: () => window.open(`https://huggingface.co/${id}`, '_blank') },
    ];

    const options = [...companyOptions, ...(companyOptions.length > 0 ? [{ id: "sep", label: "", desc: "", icon: <></>, bg: "", iconColor: "", action: () => {} }] : []), ...genericOptions];

    return (
      <>
        <div className="fixed inset-0 z-40" onClick={onClose} />
        <div className="absolute right-0 top-full mt-1 z-50 w-[220px] animate-fade-in" onClick={(e) => e.stopPropagation()}>
          <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden">
            <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
              <div className="text-[9px] font-semibold text-gray-700 truncate">{id.length > 30 ? id.slice(0, 30) + '...' : id}</div>
              <div className="text-[8px] text-gray-400 mt-0.5">{options.length} actions available</div>
            </div>
            <div className="p-1.5 space-y-0.5">
              {options.map((opt, idx) =>
                opt.id === "sep" ? (
                  <div key="sep" className="flex items-center gap-2 px-2 py-0.5">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-[7px] text-gray-400 uppercase tracking-wider">Generic</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                ) : (
                  <button
                    key={opt.id}
                    onClick={() => { opt.action(); onClose(); }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-50 transition text-left group"
                  >
                    <div className={`w-7 h-7 rounded-lg ${opt.bg} flex items-center justify-center shrink-0`}>
                      <span className={opt.iconColor}>{opt.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-medium text-gray-700 group-hover:text-gray-900">{opt.label}</div>
                      <div className="text-[8px] text-gray-400 truncate">{opt.desc}</div>
                    </div>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── Active action menu model ID ──
  const [activeActionMenu, setActiveActionMenu] = useState<string | null>(null);

  // ── Model Card ──
  function ModelCard({ m, index }: { m: any; index: number }) {
    const id = m.id || "";
    const task = m.pipeline_tag ? m.pipeline_tag.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "";
    const size = m.cardData?.params || extractSize(id, m.tags) || "";
    const author = id.split("/")[0] || "community";
    const name = id.split("/")[1] || id;
    const gradient = getModelCardGradient(id);
    const isProprietary = m.tags?.includes("proprietary");

    return (
      <div
        className="group cursor-pointer bg-white rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all duration-300 animate-fadeIn"
        style={{ animationDelay: `${index * 30}ms` }}
        onClick={() => { setActiveActionMenu(null); navigate(`/?q=Tell me about ${id}`); }}
      >
        {/* Thumbnail area - Showcase design */}
        <div className={`h-28 bg-gradient-to-br ${gradient} flex items-center justify-center relative overflow-hidden`}>
          {/* Decorative elements */}
          <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full bg-white/20" />
          <div className="absolute -bottom-6 -left-6 w-16 h-16 rounded-full bg-white/15" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-white/10" />

          {/* Center icon with company branding */}
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${currentSource.fromColor} ${currentSource.toColor} flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
            {id.toLowerCase().includes("llama-3.3") || id.toLowerCase().includes("llama") ? (
              <Brain className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("mistral") || id.toLowerCase().includes("mixtral") ? (
              <Zap className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("qwen") ? (
              <MessageSquare className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("deepseek") ? (
              <Terminal className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("diffusion") || id.toLowerCase().includes("flux") || id.toLowerCase().includes("stable") ? (
              <ImageIcon className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("bert") || id.toLowerCase().includes("roberta") ? (
              <FileText className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("clip") ? (
              <Eye className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("sentence") || id.toLowerCase().includes("nomic") || id.toLowerCase().includes("bge") ? (
              <BarChart3 className="w-7 h-7 text-white" />
            ) : id.toLowerCase().includes("whisper") || id.toLowerCase().includes("kokoro") ? (
              <Music className="w-7 h-7 text-white" />
            ) : (
              <Cpu className="w-7 h-7 text-white" />
            )}
          </div>

          {/* Task badge */}
          <span className="absolute top-2 left-2 flex items-center gap-1 text-[8px] px-1.5 py-0.5 rounded-md bg-white/90 text-blue-700 border border-blue-200 shadow-sm font-medium">
            {getTaskIcon(task)}
            {task || "Model"}
          </span>

          {/* Source badge */}
          <span className="absolute top-2 right-7 flex items-center gap-1 text-[8px] px-1.5 py-0.5 rounded-md bg-white/90 text-gray-600 border border-gray-200 shadow-sm">
            {sourceIcon}
            {currentSource.name}
          </span>

          {/* + Action Menu button */}
          <div className="absolute top-2 right-1 z-10">
            <button
              onClick={(e) => { e.stopPropagation(); setActiveActionMenu(activeActionMenu === m.id ? null : m.id); }}
              className={`w-5 h-5 rounded-md flex items-center justify-center transition-all shadow-sm ${
                activeActionMenu === m.id
                  ? "bg-blue-500 text-white ring-2 ring-blue-300"
                  : "bg-white/90 text-gray-600 border border-gray-200 opacity-0 group-hover:opacity-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
              }`}
              title="Model actions"
            >
              <Plus className={`w-3 h-3 transition-transform duration-200 ${activeActionMenu === m.id ? 'rotate-45' : ''}`} />
            </button>
            {activeActionMenu === m.id && (
              <ModelActionsMenu m={m} onClose={() => setActiveActionMenu(null)} />
            )}
          </div>

          {/* Click hint */}

          {/* Click hint */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-3">
            <span className="text-[10px] font-semibold text-white bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
              Click to Ask →
            </span>
          </div>

          {/* Model size badge */}
          {size && (
            <span className="absolute bottom-2 left-2 text-[7px] px-1.5 py-0.5 rounded-md bg-black/30 text-white/90 font-mono">
              {size}
            </span>
          )}
        </div>

        {/* Card body */}
        <div className="p-3">
          {/* Model ID */}
          <div className="flex items-start gap-1 mb-1">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-gray-900 truncate leading-tight group-hover:text-blue-700 transition-colors">{id}</span>
                {isProprietary && <span className="text-[6px] text-amber-700 bg-amber-50 px-1 py-0.5 rounded border border-amber-200 shrink-0">PRO</span>}
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[8px] text-gray-500 truncate">by {author}</span>
                {m.library_name && (
                  <span className="text-[7px] text-gray-400 bg-gray-100 px-1 py-0.5 rounded shrink-0">{m.library_name}</span>
                )}
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-gray-500 flex items-center gap-0.5" title="Downloads">
                <Download className="w-2.5 h-2.5" />
                {formatNumber(m.downloads || 0)}
              </span>
              <span className="text-[9px] text-pink-600 flex items-center gap-0.5" title="Likes">
                <Heart className="w-2.5 h-2.5" />
                {formatNumber(m.likes || 0)}
              </span>
              {size && size.includes("B") && !size.includes("M") && (
                <span className="text-[9px] text-amber-600 flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5" />
                  {size}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[8px] text-gray-400">
              {m.lastModified && <span>{timeAgo(m.lastModified)}</span>}
              <ExternalLink className="w-2 h-2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Trending indicator */}
          {(m.downloads || 0) > 10000000 && (
            <div className="flex items-center gap-1 mt-1">
              <div className="flex items-center gap-0.5 text-[7px] text-green-600 bg-green-50 px-1 py-0.5 rounded">
                <TrendingUp className="w-2 h-2" />
                Trending
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── Trending Hero ──
  function TrendingHero() {
    if (trendingModels.length === 0 && trendingLoading) {
      return (
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl p-4 border border-amber-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">Trending Now</span>
            <Loader2 className="w-3 h-3 animate-spin text-orange-400 ml-1" />
          </div>
          <div className="flex items-center justify-center py-6">
            <Loader2 className="w-5 h-5 animate-spin text-orange-400" />
            <span className="text-xs text-gray-500 ml-2">Loading trending models...</span>
          </div>
        </div>
      );
    }
    if (trendingModels.length === 0) return null;

    // Pick top 8 for a compact grid
    const top8 = trendingModels.slice(0, 8);

    return (
      <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl p-4 border border-amber-200 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Flame className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Trending Now</h3>
              <p className="text-[9px] text-gray-500">Most downloaded AI models this week</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px] text-gray-400">Auto-refreshes every 5 min</span>
            <button
              onClick={() => fetchTrending()}
              className="p-1 rounded-lg hover:bg-white/50 transition text-orange-600"
              title="Refresh trending"
            >
              <RefreshCw className={`w-3 h-3 ${trendingLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Cards row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
          {top8.map((m, i) => {
            const id = m.id || "";
            const name = id.split("/")[1] || id;
            const author = id.split("/")[0] || "community";
            const gradient = getModelCardGradient(id);
            const size = m.cardData?.params || extractSize(id, m.tags) || "";
            const task = m.pipeline_tag ? m.pipeline_tag.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) : "";

            return (
              <button
                key={id}
                onClick={() => navigate(`/?q=Tell me about the trending model ${id}`)}
                className="group text-left bg-white/90 backdrop-blur-sm rounded-xl border border-amber-200/60 hover:border-amber-300 hover:shadow-lg transition-all duration-300 overflow-hidden relative animate-fadeIn"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {/* Rank badge */}
                <div className={`absolute top-1 left-1 z-10 w-5 h-5 rounded-lg flex items-center justify-center text-[8px] font-bold shadow-sm ${
                  i === 0 ? "bg-amber-400 text-white" :
                  i === 1 ? "bg-gray-300 text-white" :
                  i === 2 ? "bg-amber-700 text-white" :
                  "bg-gray-200/80 text-gray-500"
                }`}>
                  {i + 1}
                </div>

                {/* Trending fire for top 3 */}
                {i < 3 && (
                  <div className="absolute top-1 right-1 z-10">
                    <Flame className={`w-3 h-3 ${
                      i === 0 ? "text-amber-500" :
                      i === 1 ? "text-orange-400" :
                      "text-amber-600"
                    }`} />
                  </div>
                )}

                {/* Thumbnail */}
                <div className={`h-16 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
                  <div className="w-8 h-8 rounded-xl bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110">
                    {id.toLowerCase().includes("llama") ? <Brain className="w-4 h-4 text-blue-700" /> :
                     id.toLowerCase().includes("mistral") || id.toLowerCase().includes("mixtral") ? <Zap className="w-4 h-4 text-cyan-700" /> :
                     id.toLowerCase().includes("qwen") ? <MessageSquare className="w-4 h-4 text-rose-700" /> :
                     id.toLowerCase().includes("deepseek") ? <Terminal className="w-4 h-4 text-green-700" /> :
                     id.toLowerCase().includes("diffusion") || id.toLowerCase().includes("flux") || id.toLowerCase().includes("stable") ? <ImageIcon className="w-4 h-4 text-pink-700" /> :
                     id.toLowerCase().includes("bert") || id.toLowerCase().includes("roberta") ? <FileText className="w-4 h-4 text-blue-700" /> :
                     <Cpu className="w-4 h-4 text-gray-700" />}
                  </div>
                </div>

                {/* Info */}
                <div className="p-2">
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] font-semibold text-gray-800 truncate leading-tight group-hover:text-orange-700 transition-colors">{id.length > 28 ? id.slice(0, 28) + "…" : id}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="text-[7px] text-gray-400 truncate">{author}</span>
                    {size && <span className="text-[6px] text-gray-400 bg-gray-100 px-1 rounded">{size}</span>}
                  </div>
                  <div className="flex items-center justify-between mt-1 pt-1 border-t border-gray-100">
                    <span className="text-[7px] text-gray-400 flex items-center gap-0.5">
                      <Download className="w-2 h-2" />
                      {formatNumber(m.downloads || 0)}
                    </span>
                    <span className="text-[7px] text-orange-600 flex items-center gap-0.5">
                      <ArrowUp className="w-2 h-2" />
                      {formatNumber(Math.floor((m.downloads || 0) * (0.05 + Math.random() * 0.15)))}%
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Scroll to all models */}
        <div className="flex justify-center mt-3">
          <button
            onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-amber-200 text-[9px] font-medium text-amber-700 hover:bg-amber-50 transition shadow-sm"
          >
            <TrendingUp className="w-3 h-3" />
            View all models
            <ChevronDown className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>
    );
  }

  // ── Sort dropdown ──
  function SortDropdown() {
    return (
      <div className="relative">
        <button onClick={() => setShowSortDropdown(!showSortDropdown)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-300 text-xs text-gray-600 hover:text-gray-800 hover:border-gray-400 transition shadow-sm h-9">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{SORT_OPTIONS.find(o => o.value === sort)?.label || "Sort"}</span>
        </button>
        {showSortDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowSortDropdown(false)} />
            <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-xl shadow-xl min-w-[160px] overflow-hidden">
              {SORT_OPTIONS.map((o) => (
                <button key={o.value} onClick={() => { setSort(o.value); setShowSortDropdown(false); setPage(1); }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-100 transition flex items-center gap-2 ${sort === o.value ? "text-blue-700 bg-blue-50 font-medium" : "text-gray-600"}`}>
                  <span className={sort === o.value ? "text-blue-500" : "text-gray-400"}>{o.icon}</span>
                  {o.label}
                  {sort === o.value && <CheckIcon className="w-3 h-3 ml-auto text-blue-500" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  // ── Page size selector ──
  function PageSizeSelector() {
    return (
      <div className="relative">
        <button onClick={() => setShowPageSizeDropdown(!showPageSizeDropdown)}
          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-gray-300 text-xs text-gray-600 hover:text-gray-800 hover:border-gray-400 transition shadow-sm h-9">
          <span className="font-medium">{pageSize}</span>
          <span className="text-gray-400">/page</span>
          <ChevronDown className={`w-3 h-3 text-gray-400 transition ${showPageSizeDropdown ? "rotate-180" : ""}`} />
        </button>
        {showPageSizeDropdown && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowPageSizeDropdown(false)} />
            <div className="absolute right-0 top-full mt-1 z-20 bg-white border border-gray-300 rounded-xl shadow-xl min-w-[120px] overflow-hidden">
              {PAGE_SIZE_OPTIONS.map((s) => (
                <button key={s} onClick={() => { setPageSize(s); setShowPageSizeDropdown(false); setPage(1); }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-100 transition ${pageSize === s ? "text-blue-700 bg-blue-50 font-medium" : "text-gray-600"}`}>
                  {s} per page
                  {pageSize === s && <CheckIcon className="w-3 h-3 ml-auto inline text-blue-500" />}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${currentSource.fromColor} ${currentSource.toColor} flex items-center justify-center shadow-lg`}>
            {currentSource.id === "huggingface" ? <Heart className="w-5 h-5 text-white" /> :
             currentSource.id === "ollama" ? <Terminal className="w-5 h-5 text-white" /> :
             currentSource.id === "replicate" ? <Cloud className="w-5 h-5 text-white" /> :
             currentSource.id === "openrouter" ? <GitBranch className="w-5 h-5 text-white" /> :
             <Server className="w-5 h-5 text-white" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">{currentSource.name} Model Hub</h2>
            <p className="text-xs text-gray-500">{currentSource.description}</p>
          </div>
        </div>

        {/* Source Tabs */}
        <div className="flex flex-wrap gap-1 bg-gray-100 rounded-xl p-1 shadow-sm">
          {MODEL_SOURCES.map((src) => (
            <button
              key={src.id}
              onClick={() => { setModelSource(src.id); setPage(1); setUseSampleData(src.id !== "huggingface"); }}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 ${
                modelSource === src.id
                  ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              title={src.description}
            >
              <span className={modelSource === src.id ? src.color : "text-gray-400"}>{src.icon}</span>
              {src.name}
              <span className={`text-[8px] ${modelSource === src.id ? "text-gray-400" : "text-gray-400"}`}>{src.totalEstimate}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Stats Bar ── */}
      <div className="flex items-center gap-2 flex-wrap text-[10px] text-gray-500">
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-lg ${loading && models.length === 0 ? "bg-blue-50 text-blue-600" : "bg-gray-100"}`}>
          {loading && models.length === 0 ? <Loader2 className="w-3 h-3 animate-spin" /> : <Database className="w-3 h-3" />}
          <span>{loading && models.length === 0 ? "Loading..." : `${loading ? "⟳" : ""} ${models.length} shown`}</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-100">
          <Layers className="w-3 h-3" />
          <span>{total > 0 ? `${formatNumber(total)} total` : "—"}</span>
        </div>
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-100">
          <Users className="w-3 h-3" />
          <span>Page {formatNumber(page)} of {formatNumber(totalPages)}</span>
        </div>
        {fetchTime > 0 && !loading && (
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-100">
            <Clock className="w-3 h-3" />
            <span>{fetchTime}ms</span>
          </div>
        )}
        {hasActiveFilters && (
          <button onClick={clearFilters}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition border border-amber-200">
            <X className="w-3 h-3" />
            <span>{activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}</span>
          </button>
        )}

        {/* Load more badge — shows remaining model count */}
        {remainingModels > 0 && !loading && (
          <button
            onClick={() => { if (page < totalPages) setPage(p => p + 1); }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 text-yellow-700 hover:from-yellow-100 hover:to-orange-100 transition border border-yellow-200 shadow-sm"
            title="Go to next page"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="font-medium">Load more models</span>
            <span className="text-[9px] bg-yellow-200/50 px-1.5 py-0.5 rounded-full font-mono">+{formatNumber(remainingModels)}</span>
          </button>
        )}

        <a href={currentSource.providerUrl || "https://huggingface.co/models"} target="_blank" rel="noopener noreferrer"
          className="ml-auto flex items-center gap-1 px-2 py-1 rounded-lg text-blue-700 hover:bg-blue-50 transition border border-transparent hover:border-blue-200">
          <ExternalLink className="w-3 h-3" />
          Browse on {currentSource.name}
        </a>
      </div>

      {/* ── Search + Controls ── */}
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex-1 min-w-[200px] bg-white rounded-xl border border-gray-300 flex items-center gap-2 px-3 focus-within:border-blue-500/50 transition shadow-sm">
          <Search className="w-4 h-4 text-gray-500 shrink-0" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder={`Search ${currentSource.name} models...`}
            className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 py-2.5 text-xs focus:outline-none" />
          {search && <button onClick={() => { setSearch(""); setAppliedSearch(""); }} className="text-gray-400 hover:text-gray-600 p-1"><X className="w-3 h-3" /></button>}
        </div>
        <button onClick={handleSearch}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-medium hover:from-blue-500 hover:to-purple-500 transition shadow-lg shadow-blue-600/20">
          Search
        </button>

        <SortDropdown />
        <PageSizeSelector />

        {/* View toggle */}
        <button onClick={() => setView(view === "grid" ? "list" : "grid")}
          className="px-2.5 py-2 rounded-xl bg-white border border-gray-300 text-gray-500 hover:text-gray-800 hover:border-gray-400 transition shadow-sm h-9">
          {view === "grid" ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
        </button>

        {/* Sidebar toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`px-2.5 py-2 rounded-xl border transition shadow-sm h-9 ${
            sidebarOpen
              ? "bg-blue-50 border-blue-200 text-blue-700"
              : "bg-white border-gray-300 text-gray-500 hover:text-gray-800 hover:border-gray-400"
          }`}>
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {/* ── Trending Hero Section ── */}
      {modelSource === "huggingface" && !selectedTask && !appliedSearch && (
        <TrendingHero />
      )}

      {/* ── Main Content ── */}
      <div className="flex gap-4">
        {/* ── Sidebar Filters ── */}
        {sidebarOpen && (
          <div className="w-56 shrink-0 hidden lg:block">
            <div className="space-y-3 sticky top-4">
              <div className="flex items-center justify-between">
                <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filters
                  {activeFilterCount > 0 && <span className="text-[8px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">{activeFilterCount}</span>}
                </div>
                <button onClick={() => setSidebarOpen(false)} className="text-gray-400 hover:text-gray-600 p-0.5"><X className="w-3 h-3" /></button>
              </div>

              {/* Tasks */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Layers className="w-3 h-3" /> Tasks
                </div>
                <div className="space-y-0.5">
                  {MODEL_TASK_CATEGORIES.map((cat) => {
                    const isExpanded = expandedCategory === cat.name;
                    return (
                      <div key={cat.name}>
                        <button onClick={() => setExpandedCategory(isExpanded ? "" : cat.name)}
                          className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-[10px] hover:bg-gray-100 transition">
                          <span className={`font-medium ${CATEGORY_COLORS[cat.name] || "text-gray-500"}`}>{cat.name}</span>
                          <ChevronDown className={`w-2 h-2 text-gray-400 transition ${isExpanded ? "rotate-180" : ""}`} />
                        </button>
                        {isExpanded && (
                          <div className="ml-2 space-y-0.5 border-l border-gray-200 pl-1">
                            {cat.tasks.map((t) => (
                              <button key={t} onClick={() => { setSelectedTask(selectedTask === t ? "" : t); setPage(1); }}
                                className={`block w-full text-left px-2 py-1 rounded text-[9px] transition ${
                                  selectedTask === t ? "text-blue-700 bg-blue-50 font-medium" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                                }`}>{t}</button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick task chips */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1">Quick Filters</div>
                <div className="flex flex-wrap gap-1">
                  {ALL_TASKS.slice(0, 6).map((t) => (
                    <button key={t.name} onClick={() => { setSelectedTask(selectedTask === t.name ? "" : t.name); setPage(1); }}
                      className={`text-[9px] px-1.5 py-0.5 rounded border transition ${
                        selectedTask === t.name
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                      }`}>{t.name}</button>
                  ))}
                  <span className="text-[8px] text-gray-400 px-1 py-0.5">+{ALL_TASKS.length - 6}</span>
                </div>
              </div>

              {/* Libraries with model counts */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Tag className="w-3 h-3" /> Libraries <span className="text-[7px] text-gray-400">({LIBRARIES.length})</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {LIBRARIES.slice(0, 10).map((lib) => (
                    <button key={lib} onClick={() => { setSelectedLibrary(selectedLibrary === lib ? "" : lib); setPage(1); }}
                      className={`text-[9px] px-1.5 py-0.5 rounded border transition ${
                        selectedLibrary === lib
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                      }`}>{lib}</button>
                  ))}
                  <span className="text-[7px] text-gray-400 px-1 py-0.5">+{LIBRARIES.length - 10} more</span>
                </div>
              </div>

              {/* Apps */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Monitor className="w-3 h-3" /> Apps
                </div>
                <div className="flex flex-wrap gap-1">
                  {APPS.slice(0, 6).map((app) => (
                    <button key={app} onClick={() => { setSelectedLibrary(selectedLibrary === app ? "" : app); setPage(1); }}
                      className={`text-[9px] px-1.5 py-0.5 rounded border transition ${
                        selectedLibrary === app
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                      }`}>{app}</button>
                  ))}
                  <span className="text-[7px] text-gray-400 px-1 py-0.5">+{APPS.length - 6} more</span>
                </div>
              </div>

              {/* Inference Providers */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <Cloud className="w-3 h-3" /> Inference Providers
                </div>
                <div className="flex flex-wrap gap-1">
                  {INFERENCE_PROVIDERS.slice(0, 6).map((prov) => (
                    <button key={prov} onClick={() => { setSelectedLibrary(selectedLibrary === prov ? "" : prov); setPage(1); }}
                      className={`text-[9px] px-1.5 py-0.5 rounded border transition ${
                        selectedLibrary === prov
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                      }`}>{prov}</button>
                  ))}
                  <span className="text-[7px] text-gray-400 px-1 py-0.5">+{INFERENCE_PROVIDERS.length - 6} more</span>
                </div>
              </div>

              {/* Licenses */}
              <div>
                <div className="text-[9px] text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Licenses
                </div>
                <div className="flex flex-wrap gap-1">
                  {LICENSES.slice(0, 6).map((lic) => (
                    <button key={lic} onClick={() => { setSelectedLicense(selectedLicense === lic ? "" : lic); setPage(1); }}
                      className={`text-[9px] px-1.5 py-0.5 rounded border transition ${
                        selectedLicense === lic
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                      }`}>{lic}</button>
                  ))}
                  <span className="text-[7px] text-gray-400 px-1 py-0.5">+{LICENSES.length - 6} more</span>
                </div>
              </div>

              {hasActiveFilters && (
                <button onClick={clearFilters}
                  className="w-full text-[10px] px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 hover:from-blue-100 hover:to-purple-100 transition border border-blue-200 flex items-center justify-center gap-1">
                  <RefreshCw className="w-3 h-3" /> Clear all filters ({activeFilterCount})
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Results ── */}
        <div className="flex-1 min-w-0" ref={resultsRef}>
          {/* Mobile filter chips */}
          <div className="lg:hidden flex flex-wrap gap-1.5 mb-3 overflow-x-auto pb-1">
            {ALL_TASKS.slice(0, 6).map((t) => (
              <button key={t.name} onClick={() => { setSelectedTask(selectedTask === t.name ? "" : t.name); setPage(1); }}
                className={`text-[10px] px-2 py-1 rounded-full border transition whitespace-nowrap ${
                  selectedTask === t.name
                    ? "bg-blue-50 text-blue-700 border-blue-200"
                    : "text-gray-500 border-gray-200 hover:text-gray-700 hover:border-gray-300"
                }`}>
                {t.icon}
                <span className="ml-1">{t.name}</span>
              </button>
            ))}
            <span className="text-[10px] text-gray-400 px-1 py-1 whitespace-nowrap">+{ALL_TASKS.length - 6} more</span>
          </div>

          {/* Result meta */}
          <div className="flex items-center justify-between mb-3">
            <div className="text-[11px] text-gray-500 flex items-center gap-2">
              {loading && models.length === 0 ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-blue-700" />
                  Fetching models...
                </span>
              ) : (
                <>
                  <span className="font-medium text-gray-700">{models.length}</span> models
                  {total > 0 && <span className="text-gray-400">of {formatNumber(total)}</span>}
                  <span className="text-gray-300">·</span>
                  <span className="text-gray-400">Page {formatNumber(page)}</span>
                </>
              )}
              {loading && <Loader2 className="w-3 h-3 animate-spin text-blue-700" />}
            </div>
            {selectedTask && (
              <span className="text-[9px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200 font-medium">
                {selectedTask}
              </span>
            )}
          </div>

          {/* Error/warning */}
          {error && (
            <div className="text-amber-700 text-xs bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Model cards */}
          {models.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Search className="w-12 h-12 text-gray-300 mb-3" />
              <p className="text-sm font-medium text-gray-500">No models found</p>
              <p className="text-xs text-gray-400 mt-1">Try different filters, search terms, or source</p>
              {hasActiveFilters && (
                <button onClick={clearFilters} className="mt-3 text-xs text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition border border-blue-200">
                  Clear all filters
                </button>
              )}
            </div>
          ) : view === "grid" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
              {models.map((m, i) => <ModelCard key={m.id || i} m={m} index={i} />)}
            </div>
          ) : (
            <div className="space-y-2">
              {models.map((m, i) => (
                <button key={m.id || i} onClick={() => navigate(`/?q=Tell me about ${m.id}`)}
                  className="w-full text-left bg-white rounded-xl p-3 border border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm transition-all flex items-center gap-3 group animate-fadeIn"
                  style={{ animationDelay: `${i * 20}ms` }}>
                  <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getModelCardGradient(m.id)} border flex items-center justify-center shrink-0`}>
                    <Cpu className="w-4 h-4 text-gray-700" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-800 truncate">{m.id}</span>
                      {m.library_name && <span className="text-[7px] text-gray-400 bg-gray-100 px-1 rounded shrink-0">{m.library_name}</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] text-gray-500 capitalize truncate">{m.pipeline_tag?.replace(/-/g, " ") || "Model"}</span>
                      <span className="text-[9px] text-gray-400">· {formatNumber(m.downloads || 0)} downloads</span>
                      {m.lastModified && <span className="text-[9px] text-gray-400">· {timeAgo(m.lastModified)}</span>}
                    </div>
                  </div>
                  <span className="text-[9px] text-blue-700 font-medium opacity-0 group-hover:opacity-100 transition shrink-0">Ask →</span>
                </button>
              ))}
            </div>
          )}

          {/* ── Pagination ── */}
          {totalPages > 1 && !loading && (
            <div className="flex flex-col items-center gap-3 mt-6">
              <div className="flex items-center justify-center gap-1 flex-wrap">
                {/* First page */}
                <button onClick={() => setPage(1)} disabled={page === 1}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm"
                  title="First page">
                  <ChevronsLeft className="w-3.5 h-3.5" />
                </button>
                {/* Previous */}
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm"
                  title="Previous page">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>

                {/* Page numbers */}
                {renderPageNumbers().map((p, i) =>
                  typeof p === "string" ? (
                    <span key={`ellipsis-${i}`} className="px-1.5 text-gray-400 text-[10px]">···</span>
                  ) : (
                    <button key={p} onClick={() => setPage(p)}
                      className={`min-w-[28px] h-7 rounded-lg text-[10px] font-medium transition border shadow-sm ${
                        page === p
                          ? "bg-blue-100 text-blue-700 border-blue-300"
                          : "bg-white border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-400"
                      }`}>{p}</button>
                  )
                )}

                {/* Next */}
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm"
                  title="Next page">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                {/* Last page */}
                <button onClick={() => setPage(totalPages)} disabled={page === totalPages}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm"
                  title="Last page">
                  <ChevronsRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Go to page + stats */}
              <div className="flex items-center gap-3 text-[10px] text-gray-500 flex-wrap justify-center">
                <div className="flex items-center gap-1.5">
                  <span>Go to:</span>
                  <input
                    type="number" min={1} max={Math.min(totalPages, 100000)}
                    value={goToPageInput}
                    onChange={(e) => setGoToPageInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleGoToPage()}
                    placeholder={`1-${formatNumber(Math.min(totalPages, 100000))}`}
                    className="w-14 px-1.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-900 text-center text-[10px] focus:outline-none focus:border-blue-500/50"
                  />
                  <button onClick={handleGoToPage} disabled={totalPages > 100000}
                    className="px-2 py-1 rounded-lg bg-gray-100 border border-gray-300 text-gray-600 hover:text-gray-800 hover:bg-gray-200 transition disabled:opacity-50 text-[10px]">
                    Go
                  </button>
                </div>
                <div className="flex items-center gap-2 text-[9px] text-gray-400">
                  <span>Page {formatNumber(page)} of {formatNumber(totalPages)}</span>
                  <span>·</span>
                  <span>{formatNumber(total)} total models</span>
                  <span>·</span>
                  <span>{pageSize} per page</span>
                  <span>·</span>
                  <span>{fetchTime}ms</span>
                </div>
              </div>
            </div>
          )}

          {/* Loading overlay */}
          {loading && models.length > 0 && (
            <div className="flex items-center justify-center py-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-xl px-4 py-3 border border-gray-200 shadow-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                <span className="text-xs text-gray-500">Refreshing models...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div className="flex items-center justify-center gap-3 pt-3 text-[9px] text-gray-400 flex-wrap">
        <span>Data from {currentSource.name} API</span>
        <span>·</span>
        <span>{formatNumber(total)} models available</span>
        <span>·</span>
        {modelSource === "huggingface" ? (
          <button onClick={() => { setUseSampleData(!useSampleData); setPage(1); }}
            className="hover:text-blue-600 transition underline underline-offset-2">
            {useSampleData ? "Switch to live API" : "Use sample data (offline)"}
          </button>
        ) : (
          <span>Sample dataset (offline demo)</span>
        )}
        <span>·</span>
        <a href={currentSource.providerUrl || "https://huggingface.co/models"} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 transition underline underline-offset-2">
          Open on {currentSource.name} <ExternalLink className="w-2 h-2 inline" />
        </a>
      </div>
    </div>
  );
}

// Inline CheckIcon since it's used in dropdowns
function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// Inline HelpCircle icon since it's used a lot
function HelpCircle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
