# Typegame Backend

This is the backend server for the Typegame project, built with Node.js, Express, and SQLite.

## Features

- User registration and login
- Random text paragraphs for typing practice
- Score tracking and storage
- Leaderboard functionality
- RESTful API endpoints

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Start the server:

```bash
# Production mode
npm start

# Development mode with nodemon
npm run dev
```

The server will start on http://localhost:3000

## API Endpoints

### Paragraphs

- `GET /api/paragraphs/random` - Get a random text paragraph
  - Query params:
    - `difficulty` (optional): 'easy', 'medium', or 'hard'

### Users

- `POST /api/users/register` - Register a new user
  - Body: `{"username": "...", "email": "...", "password": "..."}`

- `POST /api/users/login` - Login a user
  - Body: `{"email": "...", "password": "..."}`

### Scores

- `POST /api/scores` - Save a user's typing score
  - Body: `{"userId": 1, "wpm": 60.5, "accuracy": 95.2, "timeTaken": 60}`

- `GET /api/users/:userId/scores` - Get a user's high scores
  - Query params:
    - `limit` (optional): Number of scores to return

- `GET /api/leaderboard` - Get global leaderboard
  - Query params:
    - `limit` (optional): Number of top scores to return

### Health

- `GET /api/health` - Check server health status

## Database

The application uses SQLite for data storage. The database file will be automatically created when the server starts.

Tables:
- `users` - Stores user information
- `scores` - Stores typing scores
- `paragraphs` - Stores text paragraphs for typing practice

## Security Notes

- This is a basic implementation for demonstration purposes
- In a production environment, you should:
  - Use bcrypt or similar for password hashing
  - Implement JWT authentication
  - Add input validation and sanitization
  - Add rate limiting
  - Configure HTTPS

## License

MIT