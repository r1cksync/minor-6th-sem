# FolkFusion AI 🎵

AI-powered folk music generation platform that allows users to create unique folk music by combining voices and melodies, generating AI lyrics, and composing melodies.

![FolkFusion AI](https://via.placeholder.com/1200x400?text=FolkFusion+AI)

## 🌟 Features

- **Voice Fusion**: Upload two songs and create a new track where Song B is re-sung in the voice of Song A
- **AI Lyrics Generation**: Generate authentic folk song lyrics in multiple languages and styles
- **Melody Generation**: Get AI-assisted melody descriptions and composition suggestions
- **User Authentication**: Secure JWT-based authentication with token refresh
- **Generation History**: Track and manage all your past creations
- **Responsive Design**: Beautiful, mobile-friendly UI

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│   Next.js App   │────▶│   FastAPI       │────▶│   MongoDB       │
│   (Frontend)    │     │   (Backend)     │     │   (Database)    │
│                 │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
          ┌─────────────────┐       ┌─────────────────┐
          │                 │       │                 │
          │   AWS S3        │       │   Groq AI       │
          │   (Storage)     │       │   (LLM)         │
          │                 │       │                 │
          └─────────────────┘       └─────────────────┘
```

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand + React Context
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion

### Backend
- **Framework**: FastAPI (Python)
- **Database**: MongoDB with Motor
- **Storage**: AWS S3
- **AI**: Groq API (LLaMA 3.3 70B)
- **Auth**: JWT with bcrypt

## 📁 Project Structure

```
folkfusion-ai/
├── frontend/                 # Next.js frontend application
│   ├── src/
│   │   ├── app/             # App router pages
│   │   ├── components/      # Reusable components
│   │   ├── contexts/        # React contexts
│   │   └── lib/             # Utilities and API client
│   └── ...
│
├── backend/                  # FastAPI backend application
│   ├── app/
│   │   ├── core/            # Config, database, security
│   │   ├── models/          # Pydantic schemas
│   │   ├── routes/          # API endpoints
│   │   └── services/        # Business logic
│   └── ...
│
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB
- AWS Account (for S3)
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/folkfusion-ai.git
cd folkfusion-ai
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Run the server
python run.py
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Edit .env.local if needed

# Run development server
npm run dev
```

### 4. Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## 🔧 Configuration

### Backend Environment Variables

```env
# MongoDB
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=folkfusion_ai

# JWT
JWT_SECRET_KEY=your-secret-key
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AWS S3
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
S3_BUCKET_NAME=folkfusion-ai-media

# Groq AI
GROQ_API_KEY=your-groq-key
```

### Frontend Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=FolkFusion AI
```

## 📱 Screenshots

### Landing Page
Beautiful hero section with feature highlights and call-to-action.

### Dashboard
User dashboard with stats, quick actions, and recent activity.

### Voice Fusion Studio
Upload voice and melody sources to create unique fusions.

### AI Lyrics Generator
Generate folk song lyrics with customizable style and language.

## 🎯 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh token |
| GET | `/api/auth/me` | Get current user |

### Generations
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generations/upload-voice` | Upload voice file |
| POST | `/api/generations/upload-melody` | Upload melody file |
| POST | `/api/generations/lyrics` | Generate lyrics |
| POST | `/api/generations/voice-conversion` | Create voice conversion |
| GET | `/api/generations/history` | Get history |

## 🔮 Future Enhancements

- [ ] Real-time voice conversion with RVC/So-VITS-SVC
- [ ] AI melody audio generation with MusicGen
- [ ] Social sharing features
- [ ] Collaboration tools
- [ ] Mobile app (React Native)
- [ ] Premium subscription tiers

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework
- [Next.js](https://nextjs.org/) - React framework
- [Groq](https://groq.com/) - Fast AI inference
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- [Framer Motion](https://www.framer.com/motion/) - Animation library

---

Made with ❤️ by FolkFusion AI Team
