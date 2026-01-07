# FolkFusion AI - Frontend

Modern, responsive frontend for the FolkFusion AI platform built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **Modern UI**: Beautiful, responsive design with Tailwind CSS
- **Authentication**: Complete auth flow with JWT tokens
- **Voice Fusion Studio**: Upload and combine voice/melody sources
- **AI Lyrics Generator**: Create folk lyrics with AI assistance
- **Generation History**: Browse and manage past generations
- **Audio Player**: Custom audio player component
- **Real-time Feedback**: Toast notifications and loading states

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **Animations**: Framer Motion
- **HTTP Client**: Axios
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css           # Global styles
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Landing page
│   │   ├── login/
│   │   │   └── page.tsx          # Login page
│   │   ├── register/
│   │   │   └── page.tsx          # Register page
│   │   └── dashboard/
│   │       ├── layout.tsx        # Dashboard layout with sidebar
│   │       ├── page.tsx          # Dashboard home
│   │       ├── voice-fusion/
│   │       │   └── page.tsx      # Voice fusion studio
│   │       ├── lyrics/
│   │       │   └── page.tsx      # Lyrics generator
│   │       ├── history/
│   │       │   ├── page.tsx      # History list
│   │       │   └── [id]/
│   │       │       └── page.tsx  # Generation detail
│   │       └── settings/
│   │           └── page.tsx      # User settings
│   ├── components/
│   │   ├── index.ts              # Component exports
│   │   ├── FileUpload.tsx        # Drag-drop file upload
│   │   ├── AudioPlayer.tsx       # Custom audio player
│   │   └── Sidebar.tsx           # Navigation sidebar
│   ├── contexts/
│   │   └── AuthContext.tsx       # Auth state management
│   └── lib/
│       ├── api.ts                # API client with interceptors
│       └── utils.ts              # Utility functions
├── public/
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── next.config.js
├── postcss.config.js
├── .env.local.example
└── README.md
```

## Setup

### 1. Prerequisites

- Node.js 18 or higher
- npm or yarn

### 2. Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
# or
yarn install
```

### 3. Environment Configuration

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Configure environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=FolkFusion AI
```

### 4. Run Development Server

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pages

### Landing Page (`/`)
- Hero section with product introduction
- Feature highlights
- How it works section
- Call-to-action

### Authentication
- **Login** (`/login`): Email/password login
- **Register** (`/register`): New account creation

### Dashboard (`/dashboard`)
- **Home**: Stats, quick actions, recent activity
- **Voice Fusion** (`/dashboard/voice-fusion`): Upload voice and melody sources
- **Lyrics Generator** (`/dashboard/lyrics`): AI-powered lyrics creation
- **History** (`/dashboard/history`): View all generations
- **Settings** (`/dashboard/settings`): Profile, security, notifications

## Components

### FileUpload
Drag-and-drop file upload with validation:
```tsx
<FileUpload
  label="Upload Voice"
  onFileSelect={(file) => handleSelect(file)}
  onUpload={handleUpload}
  uploadedFile={uploadedFile}
  onRemove={() => setUploadedFile(null)}
/>
```

### AudioPlayer
Custom audio player with controls:
```tsx
<AudioPlayer 
  src="https://example.com/audio.mp3" 
  title="Song Title" 
/>
```

### Sidebar
Responsive navigation sidebar with mobile support.

## API Integration

The `lib/api.ts` file provides:
- Axios instance with base URL
- Request interceptor for auth tokens
- Response interceptor for token refresh
- Auth API methods
- Generations API methods

## Styling

### Tailwind Configuration

Custom colors defined in `tailwind.config.js`:

```js
colors: {
  primary: { /* red/rust tones */ },
  secondary: { /* green/forest tones */ },
  folk: {
    cream: '#FFF8E7',
    sand: '#E8DCC4',
    brown: '#8B4513',
    rust: '#B7410E',
    forest: '#228B22',
    gold: '#DAA520',
  }
}
```

### Custom Components

CSS component classes in `globals.css`:
- `.btn-primary`, `.btn-secondary`, `.btn-outline`
- `.card`, `.card-hover`
- `.input`, `.input-error`
- `.label`, `.error-text`

## Building for Production

```bash
# Build the application
npm run build
# or
yarn build

# Start production server
npm run start
# or
yarn start
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

## Development Tips

### Adding New Pages

1. Create folder in `src/app/`
2. Add `page.tsx` file
3. Wrap with auth check if needed

### Adding New Components

1. Create in `src/components/`
2. Export from `index.ts`
3. Import where needed

### API Calls

Use the API client:
```tsx
import { generationsApi } from '@/lib/api';

const response = await generationsApi.generateLyrics({
  prompt: 'A song about...',
  style: 'folk',
  language: 'english',
  verses: 3,
});
```

## License

MIT License - See LICENSE file for details.
