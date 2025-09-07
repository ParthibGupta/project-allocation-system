# Project Allocation System Backend

This is the backend API for the University of Sydney Project Allocation System. It's built with Node.js, Express, and Supabase for data storage and authentication.

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file with the following variables:
   ```
   SUPABASE_URL=your_supabase_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   PORT=5000
   ```

3. Start the server:
   ```
   npm start
   ```

   For development with auto-reload:
   ```
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/auth/signup`: Register a new user
- `POST /api/auth/signin`: Log in a user
- `POST /api/auth/signout`: Log out a user
- `GET /api/auth/user`: Get the current user

### Projects
- `GET /api/projects`: Get all projects
- `GET /api/projects/:id`: Get a project by ID
- `POST /api/projects`: Create a new project (admin only)
- `PUT /api/projects/:id`: Update a project (admin only)
- `DELETE /api/projects/:id`: Delete a project (admin only)
- `GET /api/projects/:projectId/groups`: Get groups allocated to a project

### Students
- `GET /api/students/profile`: Get the current student's profile
- `GET /api/students/profile/:userId`: Get a student's profile by ID
- `PUT /api/students/profile`: Update student profile
- `POST /api/students/preferences`: Submit project preferences
- `GET /api/students/preferences`: Get the current student's preferences
- `GET /api/students/preferences/:userId`: Get a student's preferences by ID

### Admin
- `GET /api/admin/users`: Get all users (admin only)
- `POST /api/admin/groups`: Create a new group (admin only)
- `GET /api/admin/groups`: Get all groups (admin only)
- `POST /api/admin/allocate`: Allocate a project to a group (admin only)
- `DELETE /api/admin/allocate/:id`: Remove a project allocation (admin only)

## Authentication

Most API endpoints require authentication using a Bearer token. Include the token in the Authorization header of your requests:

```
Authorization: Bearer <token>
```

The token is obtained when signing in and should be stored securely in the client.
