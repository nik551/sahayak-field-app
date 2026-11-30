from fastapi import FastAPI

from app.api import auth, reports, wards

app = FastAPI(title="Sahayak API")
app.include_router(auth.router)
app.include_router(reports.router)
app.include_router(wards.router)


@app.get("/health")
async def health() -> dict[str, str]:
    """Liveness probe. Deliberately public: it is the one route that needs no role."""
    return {"status": "ok"}
