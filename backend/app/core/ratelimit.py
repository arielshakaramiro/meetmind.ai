"""Rate limit sederhana di memori (cukup untuk satu proses; pakai Redis bila scale out)."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

_hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)


def reset() -> None:
    _hits.clear()


def rate_limit(scope: str, limit: int, window_seconds: int = 60):
    def dependency(request: Request) -> None:
        key = (scope, request.client.host if request.client else "unknown")
        now = time.monotonic()
        hits = _hits[key]
        while hits and now - hits[0] > window_seconds:
            hits.popleft()
        if len(hits) >= limit:
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                "Terlalu banyak permintaan, coba lagi sebentar.",
                headers={"Retry-After": str(window_seconds)},
            )
        hits.append(now)

    return dependency
