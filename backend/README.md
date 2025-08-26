# Event App Backend

A modern, well-structured Node.js/Express backend with Supabase integration.

## Project Structure

```
backend/
├── config/              # Configuration files
│   └── database.js      # Supabase client configuration
├── controllers/         # Request handlers (business logic)
│   ├── authController.js
│   ├── eventController.js
│   ├── friendController.js
│   └── messageController.js
├── middleware/          # Express middleware
│   └── auth.js         # Authentication middleware
├── routes/             # API route definitions
│   ├── auth.js
│   ├── events.js
│   ├── friends.js
│   └── messages.js
├── services/           # Business logic layer
│   ├── authService.js
│   ├── eventService.js
│   ├── friendService.js
│   └── messageService.js
├── utils/              # Utility functions
│   ├── asyncHandler.js # Error handling wrapper
│   ├── logger.js       # Centralized logging
│   └── validation.js   # Input validation utilities
├── package.json
├── server.js           # Main application entry point
└── README.md
```

## Architecture

### Controllers
Handle HTTP requests and responses. They validate input, call appropriate services, and format responses.

### Services  
Contain the core business logic and interact with the database. They are reusable and independent of HTTP concerns.

### Routes
Define API endpoints and apply middleware. They delegate actual processing to controllers.

### Middleware
Cross-cutting concerns like authentication, logging, and error handling.

### Utils
Helper functions for common tasks like validation, logging, and error handling.

## Key Features

- **Clean Architecture**: Separation of concerns with distinct layers
- **Error Handling**: Centralized async error handling with proper HTTP status codes
- **Authentication**: JWT-based auth with Supabase
- **Validation**: Input validation utilities
- **Logging**: Structured logging with different levels
- **Security**: Helmet, CORS, rate limiting
- **Database**: Supabase integration with proper RLS policies

## Environment Variables

Required environment variables:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key  
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key
- `FRONTEND_URL` - Frontend application URL
- `PORT` - Server port (default: 3001)
- `NODE_ENV` - Environment (development/production)
- `LOG_LEVEL` - Logging level (ERROR/WARN/INFO/DEBUG)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables in `.env` file

3. Start the server:
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## API Endpoints

### Authentication (`/api/auth`)
- `POST /signup` - Register new user
- `POST /signin` - User login
- `POST /signout` - User logout
- `GET /me` - Get current user
- `POST /refresh` - Refresh session

### Events (`/api/events`)
- `GET /` - Get all events
- `GET /my-events` - Get user's created events
- `GET /attending` - Get events user is attending
- `POST /` - Create new event
- `PUT /:eventId` - Update event
- `DELETE /:eventId` - Delete event
- `POST /:eventId/join` - Join event
- `DELETE /:eventId/leave` - Leave event

### Friends (`/api/friends`)
- `GET /` - Get friends and friend requests
- `GET /search` - Search users
- `POST /request` - Send friend request
- `PUT /request/:friendshipId` - Accept/reject friend request
- `DELETE /:friendshipId` - Remove friend

### Messages (`/api/messages`)
- `GET /:friendId` - Get messages with friend
- `POST /` - Send message
- `GET /` - Get conversation list