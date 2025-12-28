# Google OAuth Setup Guide

## Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click **"Select a project"** → **"New Project"**
3. Name it (e.g., "Chompetition")
4. Click **"Create"**

## Step 2: Configure OAuth Consent Screen

1. Go to **APIs & Services** → **OAuth consent screen**
2. Select **External** → Click **"Create"**
3. Fill in required fields:
   - **App name**: Chompetition
   - **User support email**: your-email@example.com
   - **Developer contact**: your-email@example.com
4. Click **"Save and Continue"**
5. Skip **Scopes** (click "Save and Continue")
6. Skip **Test users** (click "Save and Continue")
7. Click **"Back to Dashboard"**

## Step 3: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **"Create Credentials"** → **"OAuth client ID"**
3. Select **Application type**: **Web application**
4. **Name**: Chompetition Web Client
5. Under **Authorized JavaScript origins**, add:
   ```
   http://localhost:3000
   ```
6. Under **Authorized redirect URIs**, add:
   ```
   http://localhost:3000/auth/callback
   https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback
   ```
   
   ⚠️ **Important**: Replace `YOUR_PROJECT_REF` with your actual Supabase project reference
   
   To find your Supabase redirect URI:
   - Go to your Supabase Dashboard
   - Click **Authentication** → **Providers** → **Google**
   - Copy the **"Callback URL (for OAuth)"**

7. Click **"Create"**
8. **Copy** your **Client ID** and **Client Secret** (you'll need these next)

## Step 4: Configure Supabase

1. Go to https://app.supabase.com/project/_/auth/providers
2. Find **Google** provider
3. Click to expand it
4. Toggle **"Enable Sign in with Google"** to ON
5. Paste your **Client ID**
6. Paste your **Client Secret**
7. Click **"Save"**

## Step 5: Add Production URLs (When Deploying)

When you deploy to production, update both:

### Google Cloud Console:
Add production URLs to **Authorized redirect URIs**:
```
https://yourdomain.com/auth/callback
```

### Supabase:
Update `NEXT_PUBLIC_SITE_URL` in your production environment:
```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## Testing

1. Go to http://localhost:3000/auth/signin
2. Click **"Continue with Google"**
3. Select your Google account
4. You should be redirected back and signed in!

## Troubleshooting

**"redirect_uri_mismatch" error**
- Make sure the callback URL in Google Console matches exactly
- Check Supabase callback URL is added
- Restart dev server after changes

**"Access blocked: This app's request is invalid"**
- OAuth consent screen not configured properly
- Make sure you completed Step 2

**User created but no profile**
- Check that the database trigger is working
- Verify migration ran successfully
- Look for user in Supabase: Authentication → Users

**Not redirecting after sign in**
- Check middleware.ts is configured
- Verify NEXT_PUBLIC_SITE_URL is set correctly
- Check browser console for errors

