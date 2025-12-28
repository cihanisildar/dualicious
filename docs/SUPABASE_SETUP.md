# Supabase Setup Guide

## Quick Start

### 1. Environment Variables

Add these to your `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Get these from: https://app.supabase.com/project/_/settings/api

### 2. Run Database Migration

**Option A: Supabase Dashboard (Recommended)**

1. Go to https://app.supabase.com/project/_/sql/new
2. Copy the contents of `supabase-migration.sql`
3. Paste into the SQL Editor
4. Click "Run"

**Option B: Using Migration Script**

```bash
npm run migrate
```

This will guide you through the process.

### 3. Enable Authentication

1. Go to **Authentication → Providers**
2. Make sure **Email** is enabled
3. (Optional) Disable email confirmation for testing:
   - Go to **Authentication → Settings**
   - Uncheck "Enable email confirmations"

### 4. Test Your Setup

```bash
npm run dev
```

Visit http://localhost:3000/auth/signup and create an account!

## What Was Created

✅ **Authentication**
- Server actions for sign in/up
- OAuth support (Google ready)
- Protected routes via middleware

✅ **Database**
- All tables with proper relations
- Row Level Security (RLS) policies
- Automatic triggers for stats
- Type-safe operations

✅ **Features**
- Challenge creation
- Reviews and attempts
- User profiles
- Image storage buckets

## Optional: Google OAuth Setup

1. Create project at https://console.cloud.google.com
2. Configure OAuth consent screen
3. Create OAuth 2.0 credentials
4. Add authorized redirect URI:
   - Development: `http://localhost:3000/auth/callback`
   - Production: `https://yourdomain.com/auth/callback`
5. Add credentials to Supabase:
   - Go to **Authentication → Providers → Google**
   - Enable and add your Client ID & Secret

## Generate Types (Optional)

After setting up your database, generate TypeScript types:

```bash
npm run types:generate
```

This will update `src/types/supabase.ts` with your actual database schema.

## Troubleshooting

**"Missing Supabase environment variables"**
- Check `.env.local` exists and has correct values
- Restart dev server after adding env vars

**Database errors**
- Make sure migration ran successfully
- Check Supabase logs in dashboard

**Auth not working**
- Verify email provider is enabled
- Check RLS policies are created
- Ensure callback route exists at `/auth/callback`

## Project Structure

```
src/
├── app/
│   ├── actions/
│   │   ├── auth.ts          # Authentication server actions
│   │   ├── challenges.ts    # Challenge CRUD operations
│   │   └── users.ts         # User management
│   ├── auth/
│   │   ├── signin/          # Sign in page
│   │   ├── signup/          # Sign up page
│   │   └── callback/        # OAuth callback handler
│   └── ...
├── lib/
│   └── supabase/
│       ├── client.ts        # Browser client
│       ├── server.ts        # Server client
│       ├── middleware.ts    # Auth middleware
│       └── auth.ts          # Auth helpers
└── types/
    ├── supabase.ts          # Generated DB types
    └── index.ts             # Type exports
```

## Next Steps

1. ✅ Set up environment variables
2. ✅ Run database migration
3. ✅ Enable authentication
4. 🎯 Test sign up/sign in
5. 🎯 Create your first challenge
6. 🎯 Deploy to Vercel/production

