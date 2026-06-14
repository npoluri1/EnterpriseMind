# Phase 1: Python & Data Foundation (Weeks 1-3)

---

## Core Concepts

### 1. Data Structures — Beyond the Basics

```python
# ---- Lists & Deques ----
from collections import deque, defaultdict, Counter
import bisect, heapq

# deque: O(1) pops from both ends
history = deque(maxlen=100)  # rolling window
history.append("action1"); history.appendleft("action2")

# bisect: maintain sorted lists
scores = [30, 50, 70]
bisect.insort(scores, 60)       # [30, 50, 60, 70]
idx = bisect.bisect_left(scores, 55)  # where would 55 go? → 2

# heapq: priority queue
heap = []
heapq.heappush(heap, (3, "low"))
heapq.heappush(heap, (1, "high"))
heapq.heappop(heap)  # (1, "high")

# ---- Dict tricks ----
d = defaultdict(list)
d["users"].append("alice")  # no KeyError

counter = Counter("abracadabra")
counter.most_common(2)  # [('a', 5), ('b', 2)]

# ---- Sets for O(1) lookup ----
blocked_ips = {"10.0.0.1", "192.168.1.1"}
"10.0.0.1" in blocked_ips  # True
```

### 2. OOP — Composition over Inheritance

```python
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

# ---- Protocol (duck-typing interface) ----
from typing import Protocol, runtime_checkable

@runtime_checkable
class Serializable(Protocol):
    def to_dict(self) -> dict: ...

class User:
    def to_dict(self) -> dict:
        return {"name": self.name}

isinstance(User(), Serializable)  # True — structural typing

# ---- Dataclass with validation ----
@dataclass
class Config:
    host: str = "localhost"
    port: int = 8000
    retries: int = field(default=3, metadata={"max": 5})

    def __post_init__(self):
        if self.port < 1 or self.port > 65535:
            raise ValueError(f"Invalid port: {self.port}")

# ---- Strategy pattern for LLM switching ----
class LLMProvider(ABC):
    @abstractmethod
    async def generate(self, prompt: str) -> str: ...

class OpenAIProvider(LLMProvider):
    async def generate(self, prompt: str) -> str:
        return f"[OpenAI] {prompt}"

class OllamaProvider(LLMProvider):
    async def generate(self, prompt: str) -> str:
        return f"[Ollama] {prompt}"

class LLMOrchestrator:
    def __init__(self, provider: LLMProvider):
        self._provider = provider

    @property
    def provider(self) -> LLMProvider:
        return self._provider

    @provider.setter
    def provider(self, p: LLMProvider):
        self._provider = p
```

### 3. AsyncIO — The Backbone of AI Agents

```python
import asyncio, aiohttp, aiofiles
from asyncio import Semaphore, gather, create_task, wait_for
from contextlib import asynccontextmanager

# ---- Core primitives ----
async def fetch(session: aiohttp.ClientSession, url: str, sem: Semaphore):
    async with sem:  # limits concurrency
        async with session.get(url) as resp:
            return await resp.json()

async def main():
    sem = Semaphore(10)  # max 10 concurrent
    async with aiohttp.ClientSession() as session:
        urls = [f"https://api.example.com/page/{i}" for i in range(100)]
        tasks = [create_task(fetch(session, u, sem)) for u in urls]
        results = await gather(*tasks, return_exceptions=True)

asyncio.run(main())

# ---- Timeout safety ----
async def risky_call():
    try:
        result = await wait_for(slow_api(), timeout=5.0)
    except asyncio.TimeoutError:
        result = {"error": "timeout", "fallback": True}

# ---- Async context manager ----
@asynccontextmanager
async def db_connection(dsn: str):
    conn = await connect(dsn)
    try:
        yield conn
    finally:
        await conn.close()

# ---- Async generator for streaming ----
async def stream_chunks(filepath: str):
    async with aiofiles.open(filepath, "r") as f:
        while chunk := await f.read(8192):
            yield chunk
```

### 4. Pydantic v2 — Validation & Settings

```python
from pydantic import BaseModel, Field, SecretStr, validator, model_validator
from pydantic_settings import BaseSettings
from typing import Literal
from datetime import datetime

# ---- Strict model ----
class AgentConfig(BaseModel, frozen=True):
    name: str = Field(min_length=1, max_length=64)
    model: Literal["gpt-4o", "claude-3", "ollama"] = "gpt-4o"
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=4096, gt=0)
    api_key: SecretStr

    @validator("name")
    def name_no_spaces(cls, v):
        if " " in v:
            raise ValueError("name cannot contain spaces")
        return v

    @model_validator(mode="after")
    def check_temperature_for_ollama(self):
        if self.model == "ollama" and self.temperature > 1.0:
            raise ValueError("Ollama max temperature is 1.0")
        return self

# ---- Settings from env / .env ----
class Settings(BaseSettings):
    app_name: str = "EnterpriseMind"
    debug: bool = False
    database_url: str = Field(default="sqlite:///data/enterprisemind.db", alias="DB_URL")
    redis_url: str = "redis://localhost:6379"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}

settings = Settings()  # auto-reads .env

# ---- Serialization ----
config = AgentConfig(name="coder-agent", model="gpt-4o", api_key="sk-xxx")
json_str = config.model_dump_json(exclude={"api_key"})
d = config.model_dump(mode="json")
```

### 5. Git — Daily Workflow

```bash
# ---- Daily commit flow ----
git checkout -b feature/data-pipeline
git add src/ tests/
git commit -m "feat: add data cleaning pipeline"
git push -u origin feature/data-pipeline

# ---- Undo mistakes ----
git commit --amend          # fix last commit message
git reset HEAD~1            # un-commit but keep changes
git restore --staged .      # unstage everything
git checkout -b temp HEAD~3 # branch from 3 commits ago

# ---- Config ----
# .gitignore
__pycache__/
.venv/
*.pyc
.env
data/
*.db

# .gitconfig (global)
[alias]
  st = status
  lg = log --oneline --graph --all
  amend = commit --amend --no-edit
```

---

## Key Libraries — Quick Reference

### asyncio

```python
# ---- TaskGroup (3.11+) - handles failures atomically ----
async def main():
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(fetch("url1"))
        t2 = tg.create_task(fetch("url2"))
    # if t1 fails, t2 is cancelled automatically

# ---- Queue for producer/consumer ----
queue = asyncio.Queue(maxsize=100)

async def producer():
    for i in range(20):
        await queue.put(i)

async def consumer():
    while True:
        item = await queue.get()
        process(item)
        queue.task_done()
```

### pytest

```python
# conftest.py
import pytest
import asyncio

@pytest.fixture(scope="session")
def event_loop():
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()

@pytest.fixture
async def db_session():
    session = await create_session()
    yield session
    await session.close()

# test_data_pipeline.py
@pytest.mark.asyncio
async def test_clean_data(db_session):
    raw = [{"name": " Alice ", "age": "30"}]
    result = await clean_pipeline(raw)
    assert result[0]["name"] == "Alice"
    assert result[0]["age"] == 30

@pytest.mark.parametrize("input,expected", [
    ("  hello  ", "hello"),
    ("HELLO", "hello"),
    ("", ""),
])
def test_strip_and_lower(input, expected):
    assert clean_string(input) == expected
```

### pandas — Data Cleaning

```python
import pandas as pd
import numpy as np

def clean_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()

    # Drop fully empty rows/cols
    df = df.dropna(how="all").dropna(axis=1, how="all")

    # Fill missing numeric with median
    num_cols = df.select_dtypes(include=np.number).columns
    df[num_cols] = df[num_cols].fillna(df[num_cols].median())

    # Fill missing categorical with mode
    cat_cols = df.select_dtypes(include="object").columns
    df[cat_cols] = df[cat_cols].fillna(df[cat_cols].mode().iloc[0])

    # Remove duplicates
    df = df.drop_duplicates()

    # Strip whitespace on strings
    df[cat_cols] = df[cat_cols].apply(lambda x: x.str.strip())

    # Type coercion
    df["age"] = pd.to_numeric(df["age"], errors="coerce")
    df["date"] = pd.to_datetime(df["date"], errors="coerce")

    # Outlier removal (IQR)
    for col in num_cols:
        Q1, Q3 = df[col].quantile(0.25), df[col].quantile(0.75)
        IQR = Q3 - Q1
        df = df[~((df[col] < Q1 - 1.5 * IQR) | (df[col] > Q3 + 1.5 * IQR))]

    return df.reset_index(drop=True)
```

### numpy — Efficient Ops

```python
import numpy as np

arr = np.array([1, 2, 3, 4, 5])
arr * 2                     # vectorized → [2, 4, 6, 8, 10]
np.where(arr > 3, arr, 0)   # [0, 0, 0, 4, 5]
np.clip(arr, 2, 4)          # [2, 2, 3, 4, 4]

matrix = np.random.rand(1000, 1000)
%timeit matrix @ matrix.T   # milliseconds — GPU-like on CPU
```

---

## Daily Practice Schedule

### Days 1-10: Pure Python Fundamentals

| Day | Topic | Practice |
|-----|-------|----------|
| 1 | Types, control flow, comprehensions | `[x**2 for x in range(10) if x%2==0]` |
| 2 | Functions, `*args`, `**kwargs`, lambdas | Build a pipe `\|\>` decorator |
| 3 | Iterators, generators, `yield from` | `def read_in_chunks(file, size=1024)` |
| 4 | Context managers (class + contextlib) | Timer context manager |
| 5 | Decorators (functools.wraps) | `@retry(max_attempts=3)`, `@log_call` |
| 6 | Collections (deque, Counter, defaultdict) | Rolling window analyzer |
| 7 | `itertools` | `chain`, `product`, `groupby`, `islice` |
| 8 | `functools` | `lru_cache`, `partial`, `reduce`, `singledispatch` |
| 9 | `typing` | Generic types, `Protocol`, `TypeVar`, `Callable` |
| 10 | `pathlib` + `json` + `csv` steam | Config loader + CSV exporter |

**Day 1 Example:**
```python
from functools import reduce
from typing import List, TypeVar

T = TypeVar("T")

def pipe(value: T, *funcs) -> T:
    return reduce(lambda v, f: f(v), funcs, value)

result = pipe(
    "  hello world  ",
    str.strip,
    str.upper,
    lambda s: s.replace(" ", "_")
)  # "HELLO_WORLD"
```

### Days 11-20: Engineering & Tooling

| Day | Topic | Practice |
|-----|-------|----------|
| 11 | Virtual envs + Poetry/uv | `pyproject.toml` with dependencies |
| 12 | Debugging (pdb, breakpoint, logging) | `logging` config with rotation |
| 13 | pytest + fixtures + mocking | Test all previous exercises |
| 14 | mypy + ruff + pre-commit | `.pre-commit-config.yaml` setup |
| 15 | AsyncIO basics | `asyncio.run()`, `create_task`, `gather` |
| 16 | aiohttp client + retries | Exponential backoff wrapper |
| 17 | CLI with argparse/typer | `data-clean` CLI tool |
| 18 | Pydantic models | Config validation + env parsing |
| 19 | Git branching + PR workflow | `git flow` simulation |
| 20 | CI/CD (GitHub Actions) | Run tests + lint on push |

---

## Project 1: Data Cleaning Pipeline

```python
# src/data_pipeline/cleaner.py
import pandas as pd
import numpy as np
from pathlib import Path
from typing import Literal, Optional
from pydantic import BaseModel, Field
import logging

logger = logging.getLogger(__name__)

class CleanConfig(BaseModel):
    drop_duplicates: bool = True
    strip_strings: bool = True
    fill_na_strategy: Literal["median", "mean", "mode"] = "median"
    outlier_method: Optional[Literal["iqr", "zscore"]] = "iqr"
    zscore_threshold: float = Field(default=3.0, ge=1.0, le=5.0)

class DataCleaner:
    def __init__(self, config: Optional[CleanConfig] = None):
        self.config = config or CleanConfig()

    def clean(self, df: pd.DataFrame) -> pd.DataFrame:
        df = df.copy()
        logger.info(f"Cleaning DataFrame: {df.shape}")

        if self.config.drop_duplicates:
            before = len(df)
            df = df.drop_duplicates()
            logger.info(f"Dropped {before - len(df)} duplicates")

        if self.config.strip_strings:
            str_cols = df.select_dtypes(include="object").columns
            df[str_cols] = df[str_cols].apply(lambda x: x.str.strip())

        num_cols = df.select_dtypes(include=np.number).columns
        if self.config.fill_na_strategy == "median":
            df[num_cols] = df[num_cols].fillna(df[num_cols].median())
        elif self.config.fill_na_strategy == "mean":
            df[num_cols] = df[num_cols].fillna(df[num_cols].mean())
        elif self.config.fill_na_strategy == "mode":
            df[num_cols] = df[num_cols].fillna(df[num_cols].mode().iloc[0])

        if self.config.outlier_method == "iqr":
            for col in num_cols:
                Q1, Q3 = df[col].quantile(0.25), df[col].quantile(0.75)
                iqr = Q3 - Q1
                mask = (df[col] >= Q1 - 1.5 * iqr) & (df[col] <= Q3 + 1.5 * iqr)
                df = df[mask]
        elif self.config.outlier_method == "zscore":
            for col in num_cols:
                z = np.abs((df[col] - df[col].mean()) / df[col].std())
                df = df[z < self.config.zscore_threshold]

        return df.reset_index(drop=True)

    def to_csv(self, df: pd.DataFrame, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(path, index=False)
        logger.info(f"Saved {len(df)} rows to {path}")
```

```python
# src/data_pipeline/cli.py
import typer
import pandas as pd
from pathlib import Path
from cleaner import DataCleaner, CleanConfig

app = typer.Typer(name="data-clean")

@app.command()
def clean(
    input: Path = typer.Argument(..., help="Input CSV"),
    output: Path = typer.Argument(Path("cleaned.csv")),
    drop_duplicates: bool = True,
    outlier_method: str = "iqr",
):
    df = pd.read_csv(input)
    config = CleanConfig(drop_duplicates=drop_duplicates, outlier_method=outlier_method)
    cleaner = DataCleaner(config)
    result = cleaner.clean(df)
    cleaner.to_csv(result, output)
    typer.echo(f"Cleaned {len(df)} → {len(result)} rows")

if __name__ == "__main__":
    app()
```

```bash
# Usage
uv run python -m src.data_pipeline.cli clean input.csv output.csv --outlier-method zscore
```

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.4.0
    hooks:
      - id: ruff
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.9.0
    hooks:
      - id: mypy
        additional_dependencies: [pydantic]
```

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: astral-sh/setup-uv@v3
        with:
          version: "0.4.x"
      - run: uv sync
      - run: uv run ruff check src/ tests/
      - run: uv run mypy src/
      - run: uv run pytest --cov=src --cov-report=xml
      - uses: codecov/codecov-action@v4
```

---

## Project 2: Weather API Client (AsyncIO Mastery)

```python
# src/weather_client/client.py
import asyncio
import aiohttp
from asyncio import Semaphore
from dataclasses import dataclass
from typing import Optional
from pydantic import BaseModel
import logging

logger = logging.getLogger(__name__)

class WeatherReading(BaseModel):
    city: str
    temperature: float
    humidity: float
    wind_speed: float
    description: str

@dataclass
class WeatherClient:
    api_key: str
    base_url: str = "https://api.openweathermap.org/data/2.5"
    max_concurrent: int = 5
    timeout: int = 10

    async def __aenter__(self):
        self._session = aiohttp.ClientSession()
        self._sem = Semaphore(self.max_concurrent)
        return self

    async def __aexit__(self, *args):
        await self._session.close()

    async def fetch_city(self, city: str) -> Optional[WeatherReading]:
        url = f"{self.base_url}/weather"
        params = {"q": city, "appid": self.api_key, "units": "metric"}
        async with self._sem:
            try:
                async with self._session.get(url, params=params,
                                             timeout=aiohttp.ClientTimeout(total=self.timeout)) as resp:
                    if resp.status == 429:
                        retry_after = int(resp.headers.get("Retry-After", 5))
                        logger.warning(f"Rate limited, waiting {retry_after}s")
                        await asyncio.sleep(retry_after)
                        return await self.fetch_city(city)
                    resp.raise_for_status()
                    data = await resp.json()
                    return WeatherReading(
                        city=data["name"],
                        temperature=data["main"]["temp"],
                        humidity=data["main"]["humidity"],
                        wind_speed=data["wind"]["speed"],
                        description=data["weather"][0]["description"],
                    )
            except asyncio.TimeoutError:
                logger.error(f"Timeout fetching {city}")
                return None
            except aiohttp.ClientError as e:
                logger.error(f"HTTP error for {city}: {e}")
                return None

    async def fetch_many(self, cities: list[str]) -> dict[str, Optional[WeatherReading]]:
        tasks = [asyncio.create_task(self.fetch_city(c)) for c in cities]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        return {
            city: r if isinstance(r, WeatherReading) else None
            for city, r in zip(cities, results)
        }

# ---- Streaming version ----
    async def stream_cities(self, cities: list[str]):
        """Yield results as they complete (not waiting for all)."""
        pending = {asyncio.create_task(self.fetch_city(c)): c for c in cities}
        while pending:
            done, _ = await asyncio.wait(pending, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                city = pending.pop(task)
                result = task.result()
                yield city, result
```

```python
# src/weather_client/cli.py
import asyncio
import typer
import json
from pathlib import Path
from client import WeatherClient

app = typer.Typer()

@app.command()
def current(
    cities: list[str] = typer.Argument(..., help="City names"),
    api_key: str = typer.Option(..., envvar="WEATHER_API_KEY"),
    output: Path = typer.Option(None),
):
    async def run():
        async with WeatherClient(api_key) as client:
            results = await client.fetch_many(cities)
        return results

    results = asyncio.run(run())
    data = {k: v.model_dump() if v else None for k, v in results.items()}

    if output:
        output.write_text(json.dumps(data, indent=2))
    else:
        typer.echo(json.dumps(data, indent=2))

if __name__ == "__main__":
    app()
```

```python
# tests/test_weather_client.py
import pytest
from unittest.mock import AsyncMock, patch
from src.weather_client.client import WeatherClient, WeatherReading

@pytest.mark.asyncio
async def test_fetch_city_success():
    mock_resp = AsyncMock()
    mock_resp.__aenter__.return_value = mock_resp
    mock_resp.status = 200
    mock_resp.json.return_value = {
        "name": "London",
        "main": {"temp": 15.0, "humidity": 72},
        "wind": {"speed": 5.2},
        "weather": [{"description": "clear sky"}],
    }

    with patch("aiohttp.ClientSession.get", return_value=mock_resp):
        async with WeatherClient(api_key="test") as client:
            result = await client.fetch_city("London")
            assert isinstance(result, WeatherReading)
            assert result.city == "London"
            assert result.temperature == 15.0

@pytest.mark.asyncio
async def test_fetch_city_timeout():
    mock_resp = AsyncMock()
    mock_resp.__aenter__.side_effect = asyncio.TimeoutError

    with patch("aiohttp.ClientSession.get", return_value=mock_resp):
        async with WeatherClient(api_key="test", timeout=1) as client:
            result = await client.fetch_city("Nowhere")
            assert result is None
```

---

## Project Structure

```
D:\WorkSpace\EnterpriseMind\
├── pyproject.toml          # project config
├── .pre-commit-config.yaml
├── .github/workflows/ci.yml
├── .gitignore
├── .env                    # API keys (gitignored)
├── src/
│   ├── __init__.py
│   ├── data_pipeline/
│   │   ├── __init__.py
│   │   ├── cleaner.py
│   │   └── cli.py
│   └── weather_client/
│       ├── __init__.py
│       ├── client.py
│       └── cli.py
└── tests/
    ├── __init__.py
    ├── conftest.py
    ├── test_cleaner.py
    └── test_weather_client.py
```

```toml
# pyproject.toml
[project]
name = "enterprisemind-phase1"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = [
    "pydantic>=2.0",
    "pydantic-settings",
    "pandas>=2.0",
    "numpy>=1.26",
    "aiohttp>=3.9",
    "aiofiles>=23.0",
    "typer>=0.9",
]

[project.optional-dependencies]
dev = [
    "pytest>=8.0",
    "pytest-asyncio>=0.23",
    "pytest-cov>=4.0",
    "ruff>=0.4",
    "mypy>=1.9",
    "pre-commit>=3.6",
]

[tool.ruff]
target-version = "py311"
line-length = 100
select = ["E", "F", "I", "N", "W", "UP", "B", "SIM"]

[tool.mypy]
strict = true
python_version = "3.11"

[tool.pytest.ini_options]
asyncio_mode = "auto"
testpaths = ["tests"]
```

---

## Verification Checklist

```bash
# Run these daily — green is good
uv sync                    # install deps
uv run ruff check src/     # lint
uv run mypy src/           # type check
uv run pytest --cov=src/   # test + coverage
pre-commit run --all-files # hook check
```
