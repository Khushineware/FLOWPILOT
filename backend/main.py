from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import shipments, predict, optimize, alerts, carbon, config

app = FastAPI(title="FlowPilot API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(shipments.router, prefix="/api")
app.include_router(predict.router, prefix="/api")
app.include_router(optimize.router, prefix="/api")
app.include_router(alerts.router, prefix="/api")
app.include_router(carbon.router, prefix="/api")
app.include_router(config.router, prefix="/api")


@app.on_event("startup")
def startup():
    from database import init_db
    init_db()


@app.get("/")
def root():
    return {"message": "FlowPilot API is running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
