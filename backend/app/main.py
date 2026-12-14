from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import CORS_ORIGINS
from app.errors import register_error_handlers
from app.routers.assets import router as assets_router
from app.routers.dashboard import router as dashboard_router
from app.routers.employees import router as employees_router
from app.routers.subscriptions import router as subscriptions_router


app = FastAPI(title="Smart IT Asset & Subscription Management System")
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
register_error_handlers(app)
app.include_router(employees_router)
app.include_router(assets_router)
app.include_router(dashboard_router)
app.include_router(subscriptions_router)
