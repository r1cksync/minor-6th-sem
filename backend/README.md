# FolkFusion AI - Backend

AI-powered folk music generation platform backend built with FastAPI, MongoDB, AWS S3, and Groq AI.

## Features

- **User Authentication**: JWT-based authentication with access and refresh tokens
- **Voice Cloning**: Upload voice samples and convert melodies to that voice
- **AI Lyrics Generation**: Generate authentic folk song lyrics using Groq AI
- **Melody Generation**: AI-assisted melody composition suggestions
- **File Storage**: AWS S3 integration for secure media storage
- **Generation History**: Track all user generations in MongoDB

## Tech Stack

- **Framework**: FastAPI (Python 3.10+)
- **Database**: MongoDB with Motor (async driver)
- **Storage**: AWS S3
- **AI**: Groq API (LLaMA 3.3 70B)
- **Authentication**: JWT with python-jose
- **Password Hashing**: bcrypt via passlib

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI application entry
│   ├── core/
│   │   ├── __init__.py
│   │   ├── config.py           # Settings and environment variables
│   │   ├── database.py         # MongoDB connection
│   │   └── security.py         # JWT and password utilities
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py             # User schemas
│   │   └── generation.py       # Generation schemas
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py             # Authentication endpoints
│   │   └── generations.py      # Generation endpoints
│   └── services/
│       ├── __init__.py
│       ├── s3_service.py       # AWS S3 operations
│       ├── groq_service.py     # Groq AI integration
│       └── audio_service.py    # Audio processing utilities
├── requirements.txt
├── run.py                      # Server startup script
├── .env.example               # Environment template
└── README.md
```

## Setup

### 1. Prerequisites

- Python 3.10 or higher
- MongoDB (local or cloud)
- AWS Account with S3 bucket
- Groq API key

### 2. Installation

```bash
# Clone the repository
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required environment variables:

```env
# MongoDB
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=folkfusion_ai

# JWT Authentication
JWT_SECRET_KEY=your-super-secret-key-change-in-production
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# AWS S3
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=us-east-1
S3_BUCKET_NAME=folkfusion-ai-media

# Groq AI
GROQ_API_KEY=your-groq-api-key

# Server
HOST=0.0.0.0
PORT=8000
DEBUG=True

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### 4. Run the Server

```bash
# Development mode with auto-reload
python run.py

# Or using uvicorn directly
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## API Documentation

Once running, access the interactive API docs at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get tokens |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout user |

### Generations

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generations/upload-voice` | Upload voice source file |
| POST | `/api/generations/upload-melody` | Upload melody source file |
| POST | `/api/generations/lyrics` | Generate AI lyrics |
| POST | `/api/generations/melody-description` | Generate melody suggestions |
| POST | `/api/generations/voice-conversion` | Create voice conversion job |
| GET | `/api/generations/history` | Get user's generation history |
| GET | `/api/generations/{id}` | Get specific generation |
| DELETE | `/api/generations/{id}` | Delete generation |
| GET | `/api/generations/uploads/list` | List uploaded files |

## AWS S3 Setup

1. Create an S3 bucket in your AWS account
2. Configure bucket for public read (or use presigned URLs)
3. Create an IAM user with S3 access
4. Add the credentials to your `.env` file

### Sample IAM Policy

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject",
                "s3:ListBucket"
            ],
            "Resource": [
                "arn:aws:s3:::folkfusion-ai-media",
                "arn:aws:s3:::folkfusion-ai-media/*"
            ]
        }
    ]
}
```

## Voice Conversion Integration

The audio_service.py provides interfaces for voice conversion. In production, you would integrate with:

- **RVC (Retrieval-based Voice Conversion)**: High-quality voice conversion
- **So-VITS-SVC**: Singing voice conversion
- **OpenVoice**: Real-time voice cloning
- **DDSP-SVC**: Differentiable digital signal processing

## Development

### Running Tests

```bash
pytest tests/ -v
```

### Code Formatting

```bash
# Format with black
black app/

# Sort imports
isort app/
```

## Production Deployment

For production deployment:

1. Set `DEBUG=False`
2. Use a strong `JWT_SECRET_KEY`
3. Configure proper CORS origins
4. Use a production MongoDB instance
5. Set up proper logging
6. Use a process manager like Gunicorn

```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

## License

MIT License - See LICENSE file for details.
