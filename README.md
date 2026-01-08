# Life With You Server

Express.js backend server for the Life With You application.

## Setup

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Setup environment variables**:
   Copy `.env.example` to `.env` and fill in all required values.

3. **Setup database**:
   ```bash
   pnpm prisma migrate dev
   pnpm prisma generate
   ```

4. **Start Redis** (required for BullMQ):
   ```bash
   # macOS
   brew services start redis
   
   # Windows
   # Use WSL or Docker to run Redis
   ```

5. **Run the server**:
   ```bash
   pnpm dev
   ```

## Environment Variables

See `.env.example` for all required environment variables.

## API Endpoints

### Authentication
All endpoints (except `/health` and `/api/webhooks/*`) require Clerk authentication.

### User
- `GET /api/users/profile` - Get user profile
- `POST /api/users/profile` - Create/update user profile

### Onboarding
- `GET /api/onboarding/answers` - Get onboarding answers
- `POST /api/onboarding/answers` - Save onboarding answers

### Photos
- `POST /api/photos/upload` - Upload a photo (max 5 per user)
- `GET /api/photos` - Get all user photos
- `DELETE /api/photos/:photoId` - Delete a photo

### Story
- `POST /api/story/generate` - Generate 30-moment story
- `GET /api/story` - Get user's story
- `GET /api/story/moment/:momentId` - Get a specific moment

### Webhooks
- `POST /api/webhooks/clerk` - Clerk webhook endpoint

## Database

Uses Prisma ORM with PostgreSQL. Run migrations with:
```bash
pnpm prisma migrate dev
```

View database with Prisma Studio:
```bash
pnpm prisma studio
```

## Queue System

Uses BullMQ with Redis for background image generation jobs. The worker automatically processes jobs from the `image-generation` queue.

## Logging

Uses Winston for logging. Logs are written to:
- `logs/error.log` - Error logs
- `logs/combined.log` - All logs

