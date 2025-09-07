# Project Allocation System - Frontend

A React-based frontend application for the Project Allocation System with a modern dark grey color scheme and red accent buttons, now integrated with **Supabase** for authentication and database functionality.

## Features

- **Login Page**: User authentication with username and password via Supabase
- **Signup Page**: Student registration with username and password (admin accounts restricted)
- **Dashboard**: Simple dashboard after successful authentication with user profile display
- **Responsive Design**: Works on desktop and mobile devices
- **Form Validation**: Client-side validation with error messages
- **Modern UI**: Dark grey theme with red accent buttons
- **🔐 Supabase Integration**: Real authentication, user management, and database storage
- **🔒 Security**: Only students can sign up; admins are added by existing administrators

## Color Scheme

- **Background**: Dark grey (#2a2a2a, #1a1a1a)
- **Cards**: Medium grey (#404040)
- **Borders**: Light grey (#505050)
- **Buttons**: Red (#dc3545) with hover effects
- **Text**: White and light grey (#e0e0e0, #a0a0a0)

## Quick Start Guide

### Prerequisites

Before running this application, ensure you have the following installed:

- **Node.js** (version 14.0.0 or higher)
- **npm** (comes bundled with Node.js)
- **Supabase Account** (free at [supabase.com](https://supabase.com))

### Check Your Installation

Verify that Node.js and npm are properly installed:

```bash
node --version
npm --version
```

You should see output similar to:

```
v18.17.0
9.6.7
```

If you don't see version numbers, install Node.js from [nodejs.org](https://nodejs.org/)

## Installation & Setup

### Step 1: Set Up Supabase

**Important**: You need to set up Supabase before running the application!

1. Follow the complete setup guide in [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
2. Create a `.env` file with your Supabase credentials
3. Set up the database tables and policies

### Step 2: Navigate to Project Directory

Open your terminal/command prompt and navigate to the frontend folder:

```bash
cd project-allocation-system/frontend
```

### Step 3: Install Dependencies

Install all required packages and dependencies:

```bash
npm install
```

This will:

- Download all required packages including Supabase client
- Create a `node_modules` folder
- Generate a `package-lock.json` file

**Expected Output:**

```
added 1234 packages, and audited 1234 packages in 1s
found 0 vulnerabilities
```

### Step 4: Start the Development Server

Launch the application in development mode:

```bash
npm start
```

**Important:** Use `npm start`, NOT `npm run dev` (this is Create React App, not Vite/Next.js)

### Step 5: Access the Application

The application will automatically:

- Start the development server
- Open your default browser
- Navigate to [http://localhost:3000](http://localhost:3000)

## Available Scripts

| Command     | Description                                      |
| ----------- | ------------------------------------------------ |
| `npm start` | Runs the app in development mode                 |
| `npm build` | Builds the app for production                    |
| `npm test`  | Launches the test runner                         |
| `npm eject` | Ejects from Create React App (one-way operation) |

## Application Routes

Once running, you can access these routes:

- **`/`** → Redirects to `/login`
- **`/login`** → Login page (default)
- **`/signup`** → Student registration page
- **`/dashboard`** → Main dashboard (requires authentication)

## Testing the Application

### Test User Flow:

1. **Student Signup Test:**

   - Navigate to signup page
   - Fill out the form with test data:
     - Username: `teststudent`
     - Password: `password123`
     - User Type: Automatically set to `student`
   - Click "Create Student Account"
   - You'll be redirected to the dashboard

2. **Login Test:**

   - Use the same credentials from signup
   - Click "Sign In"
   - You'll be redirected to the dashboard

3. **Navigation Test:**
   - Use the logout button to return to login
   - Navigate between login and signup pages

## Supabase Integration

This application now includes:

- **🔐 Real Authentication**: User signup, login, and session management
- **🗄️ Database Storage**: User accounts stored in Supabase
- **🔒 Security**: Row Level Security (RLS) policies
- **📧 Email Support**: Built-in email authentication
- **🔄 Real-time Updates**: Automatic session management
- **👥 Role Management**: Students can sign up, admins are added by existing admins

### What's Stored in Supabase:

- **User Accounts**: Username/password authentication
- **User Profiles**: Username, password, usertype (admin/student)
- **Sessions**: Automatic login state management

### Database Tables:

- `auth.users` - Supabase authentication users
- `users` - User profile information (username, password, usertype)
- `projects` - Project data (optional)
- `project_allocations` - Project assignments (optional)

### User Management:

- **Student Signup**: Public access - anyone can create a student account
- **Admin Creation**: Restricted - only existing admins can add new admin accounts
- **Security**: Prevents unauthorized admin account creation

## Troubleshooting

### Common Issues & Solutions

#### 1. **"Missing Supabase environment variables"**

**Problem:** Supabase credentials not configured
**Solution:**

- Create `.env` file with your Supabase credentials
- Follow the [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) guide
- Restart your development server

#### 2. **"command not found: npm"**

**Problem:** npm is not installed or not in PATH
**Solution:** Install Node.js from [nodejs.org](https://nodejs.org/)

#### 3. **"EADDRINUSE: address already in use :::3000"**

**Problem:** Port 3000 is already occupied
**Solution:**

- The app will automatically suggest using port 3001
- Or manually kill the process using port 3000:

  ```bash
  # Windows
  netstat -ano | findstr :3000
  taskkill /PID <PID> /F

  # Mac/Linux
  lsof -ti:3000 | xargs kill -9
  ```

#### 4. **"Module not found" errors**

**Problem:** Dependencies not properly installed
**Solution:**

```bash
rm -rf node_modules package-lock.json
npm install
```

#### 5. **"react-scripts not found"**

**Problem:** Create React App dependencies missing
**Solution:**

```bash
npm install react-scripts
```

#### 6. **"Browser doesn't open automatically"**

**Problem:** Auto-open feature disabled
**Solution:** Manually navigate to [http://localhost:3000](http://localhost:3000)

### Supabase-Specific Issues

#### 1. **"Invalid API key"**

- Verify your anon key is correct
- Check that you're using the anon key, not the service role key
- Ensure your project is active and not paused

#### 2. **"Table does not exist"**

- Run the SQL commands in the Supabase SQL Editor
- Check that table names match exactly
- Verify RLS policies are created

#### 3. **"Authentication errors"**

- Check redirect URLs in Supabase settings
- Ensure email confirmation is configured if enabled
- Check browser console for detailed error messages

## Building for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/
│   ├── Login.js          # Login component with Supabase auth
│   ├── Signup.js         # Student signup component (admin restricted)
│   └── Dashboard.js      # Dashboard component with user info
├── App.js                # Main app component with Supabase integration
├── App.css               # App-specific styles
├── supabaseClient.js     # Supabase client configuration
├── index.js              # Entry point
└── index.css             # Global styles
```

## Security Features

- **Row Level Security (RLS)** on all database tables
- **User authentication** via Supabase Auth
- **Session management** with automatic token refresh
- **Input validation** on both client and server side
- **Secure API keys** management via environment variables
- **Admin access control** - only existing admins can create new admin accounts

## Future Enhancements

- Admin panel for user management
- User profile management
- Project management features
- Real-time notifications
- Advanced form validation
- Unit tests
- Role-based access control
- Project allocation algorithms

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the SOFT3888 course at UNSW.

## Need Help?

If you encounter issues not covered in this guide:

1. Check the [Supabase setup guide](./SUPABASE_SETUP.md)
2. Check the console for error messages
3. Verify all prerequisites are met
4. Try the troubleshooting steps above
5. Check the [React documentation](https://reactjs.org/docs/)
6. Check the [Supabase documentation](https://supabase.com/docs)
7. Contact your course instructor or team members
