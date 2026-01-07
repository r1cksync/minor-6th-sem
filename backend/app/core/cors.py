from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI

# Define all allowed origins
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    # Add production URLs here
]


def setup_cors(app: FastAPI) -> None:
    """
    Configure CORS middleware for the FastAPI application.
    This should be called early in the app setup to ensure CORS headers
    are added to all responses, including error responses.
    """
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH", "HEAD"],
        allow_headers=[
            "Accept",
            "Accept-Language",
            "Content-Type",
            "Authorization",
            "Origin",
            "X-Requested-With",
            "Access-Control-Request-Method",
            "Access-Control-Request-Headers",
            "X-CSRF-Token",
        ],
        expose_headers=[
            "Content-Length",
            "Content-Range",
            "Content-Type",
            "Authorization",
        ],
        max_age=600,  # Cache preflight requests for 10 minutes
    )
