# Task Management API

A production-ready RESTful API for managing tasks, built with Node.js, Express, and MongoDB.

## Features

- **Authentication**: JWT Access & Refresh Tokens, Bcrypt password hashing.
- **Task Management**: Create, Read, Update, Delete tasks with assignment and stats.
- **Role-Based Access**: User and Admin roles.
- **Security**: Rate limiting, localized input validation, protected routes.
- **Architecture**: Modular MVC structure.

## Tech Stack

- Node.js & Express.js
- MongoDB & Mongoose
- JSON Web Token (JWT)
- Express Validator
- Express Rate Limit

## Setup & Run

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Ensure `.env` file exists in root:
    ```
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/taskmanager
    JWT_SECRET=your_jwt_secret
    JWT_ACCESS_EXPIRATION=15m
    JWT_REFRESH_EXPIRATION=7d
    NODE_ENV=development
    ```

3.  **Run Server**
    ```bash
    # Dev mode
    npm run dev

    # Production
    npm start
    ```

## API Endpoints

### Auth
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout (invalidate refresh token)
- `GET /api/v1/auth/me` - Get current user info

### Tasks
- `POST /api/v1/tasks` - Create task
- `GET /api/v1/tasks` - Get all tasks (User: own, Admin: all). Query params: `status`, `priority`, `keyword`.
- `GET /api/v1/tasks/stats` - Get task statistics
- `GET /api/v1/tasks/:id` - Get single task
- `PUT /api/v1/tasks/:id` - Update task (Assignee: status only, Owner/Admin: all)
- `DELETE /api/v1/tasks/:id` - Delete task

### Admin
- `GET /api/v1/admin/users` - Get all users
- `PUT /api/v1/admin/users/:id/role` - Toggle user role
- `DELETE /api/v1/admin/users/:id` - Delete user

## Project Structure
```
/src
 ├── config/       # DB and Env config
 ├── controllers/  # Route controllers (logic)
 ├── middleware/   # Custom middleware (auth, error, rate limit)
 ├── models/       # Mongoose models
 ├── routes/       # Route definitions
 ├── utils/        # Utility/Helper functions
 └── app.js        # Express app setup
server.js          # Entry point
```
