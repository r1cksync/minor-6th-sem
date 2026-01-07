from app.routes.auth import router as auth_router
from app.routes.generations import router as generations_router

__all__ = [
    "auth_router",
    "generations_router"
]
