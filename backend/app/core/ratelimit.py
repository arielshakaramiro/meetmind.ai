"""Rate limit sederhana di memori (cukup untuk satu proses; pakai Redis bila scale out)."""
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request, status

from app.core.config import ON_VERCEL
from app.core.i18n import tr

_hits: dict[tuple[str, str], deque[float]] = defaultdict(deque)


def reset() -> None:
    _hits.clear()


def client_ip(request: Request) -> str:
    # Di Vercel koneksi datang dari proxy; header ini diisi ulang oleh Vercel.
    if ON_VERCEL and (forwarded := request.headers.get("x-forwarded-for")):
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(scope: str, limit: int, window_seconds: int = 60):
    def dependency(request: Request) -> None:
        key = (scope, client_ip(request))
        now = time.monotonic()
        hits = _hits[key]
        while hits and now - hits[0] > window_seconds:
            hits.popleft()
        if len(hits) >= limit:
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                tr("Too many requests, try again shortly.", "Terlalu banyak permintaan, coba lagi sebentar."),
                headers={"Retry-After": str(window_seconds)},
            )
        hits.append(now)

    return dependency
