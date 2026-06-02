from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import ducaps, tone, chat

app = FastAPI(title="DUCAP API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000",
                   "https://makeka-prueba-tecnica-brain.vercel.app/"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ducaps.router, prefix="/ducaps", tags=["ducaps"])
app.include_router(tone.router, prefix="/tone", tags=["tone"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])

@app.get("/health")
def health():
    return {"status": "ok"}
