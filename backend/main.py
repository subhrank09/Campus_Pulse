from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import FRONTEND_ORIGIN
from routers.swiggy import router as swiggy_router
from routers.oauth import router as oauth_router

app = FastAPI(
    title="CampusPulse API",
    description="CampusPulse with Swiggy MCP integration",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {
        "message": "CampusPulse API is running!",
        "status": "healthy",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(swiggy_router)
app.include_router(oauth_router)