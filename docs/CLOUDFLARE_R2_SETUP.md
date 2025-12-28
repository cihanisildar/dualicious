# Cloudflare R2 Image Storage Setup

## Step 1: Get Your R2 Credentials

### Finding Your Account ID

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Select your account (if you have multiple)
3. Go to **R2** → **Overview** (or any R2 page)
4. Your **Account ID** is displayed in the right sidebar under "Account ID"
   - It's a long alphanumeric string (e.g., `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`)
   - You can also find it in the URL: `https://dash.cloudflare.com/[ACCOUNT_ID]/r2`

### Creating R2 API Tokens (Access Key ID & Secret Access Key)

**Important**: R2 API Tokens are different from Account API Tokens. Follow these steps:

#### Method 1: From R2 Overview Page (Recommended)

1. Go to **R2** → **Overview** (you should already be here)
2. On the Overview page, look for:
   - A section titled **"R2 API Tokens"** or **"API Tokens"**
   - A button/link that says **"Manage R2 API Tokens"** or **"Create API Token"**
   - This is usually near the top of the page or in a sidebar
3. Click **"Create API Token"** or **"Create R2 API Token"**
4. Fill in the form with these recommended settings:

   **Token name**: 
   - `chompetition-upload` (or any descriptive name you prefer)
   
   **Permissions**: 
   - ✅ **Select: "Object Read & Write"**
   - This allows reading and writing images to buckets (perfect for your use case)
   - ⚠️ Don't use "Admin Read & Write" unless you need to create/delete buckets (less secure)
   
   **Specify bucket(s)**: 
   - ✅ **Select: "Apply to specific buckets only"**
   - Then select your bucket (e.g., `chompetition-images`)
   - This is more secure than "Apply to all buckets"
   - If you haven't created the bucket yet, create it first, then come back to create the token
   
   **TTL**: 
   - ✅ **Select: "Forever"** (for development/testing)
   - Or set an expiration date if you want the token to expire automatically
   
   **Client IP Address Filtering**: 
   - ✅ **Leave default** (all addresses) unless you want to restrict to specific IPs
   - You can add IP filtering later if needed for security

5. Click **"Create API Token"** or **"Continue"**
6. **IMPORTANT**: Copy both values immediately:
   - **Access Key ID**: The first value shown (starts with something like `a1b2c3d4...`)
   - **Secret Access Key**: The second value shown (longer string)
   - ⚠️ **You can only see the Secret Access Key once!** Save it securely.
   - If you lose it, you'll need to create a new token.

#### Method 2: From Bucket Settings

1. Go to **R2** → **Overview**
2. Click on an existing bucket (or create one first)
3. Inside the bucket page, look for:
   - **Settings** tab → Look for **"API Tokens"** section
   - Or a **"Manage API Tokens"** button/link

#### Method 3: From My Profile

1. Click your profile icon (top right)
2. Go to **My Profile** → **API Tokens**
3. Look for a tab called **"R2 API Tokens"** (separate from "Account API Tokens")
4. If you see it, click that tab and create a token there

**Still can't find it?** 
- Make sure you have R2 enabled on your Cloudflare account
- Try creating a bucket first, then check the bucket's settings page
- The interface may vary - look for any mention of "API", "Tokens", or "Access Keys" in the R2 section

### Finding Your Public URL

After creating your bucket, you have two options:

**Option A: Use R2.dev Subdomain (Easiest)**
1. Go to **R2** → Your bucket → **Settings**
2. Scroll to **Public Access** section
3. Enable **Public Access** if not already enabled
4. Your public URL will be: `https://pub-[ACCOUNT_ID].r2.dev`
   - Example: `https://pub-7d51d52af2304d5385228587b528aa0a.r2.dev`
5. To access files: `https://pub-[ACCOUNT_ID].r2.dev/[bucket-name]/[file-path]`
   - Example: `https://pub-7d51d52af2304d5385228587b528aa0a.r2.dev/chompetition-images/challenges/image.jpg`
   - ⚠️ **Important**: The bucket name MUST be included in the URL path

**Option B: Use Custom Domain (Recommended for Production)**
1. Go to **R2** → Your bucket → **Settings** → **Public Access**
2. Click **Connect Domain**
3. Enter your domain (e.g., `cdn.yourdomain.com`)
4. Follow DNS setup instructions
5. Use your custom domain as the public URL

## Step 2: Environment Variables

Add these to your `.env.local` file:

```env
# Cloudflare R2 Configuration
R2_ACCOUNT_ID=your_account_id_here
R2_ACCESS_KEY_ID=your_access_key_id_here
R2_SECRET_ACCESS_KEY=your_secret_access_key_here
R2_BUCKET_NAME=chompetition-images
R2_PUBLIC_URL=https://pub-your_account_id.r2.dev
```

**Example:**
```env
R2_ACCOUNT_ID=7d51d52af2304d5385228587b528aa0a
R2_ACCESS_KEY_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5
R2_SECRET_ACCESS_KEY=AbCdEfGhIjKlMnOpQrStUvWxYz1234567890
R2_BUCKET_NAME=chompetition-images
R2_PUBLIC_URL=https://pub-7d51d52af2304d5385228587b528aa0a.r2.dev
```

## Step 3: R2 Bucket Setup

1. **Create a bucket** in Cloudflare R2:
   - Go to **R2** → **Create bucket**
   - Name it: `chompetition-images` (or match your `R2_BUCKET_NAME`)
   - Choose a location close to your users

2. **Enable public access** (CRITICAL - Must be done correctly):
   - Go to your bucket → **Settings** → **Public Access**
   - Toggle **Public Access** to **ON**
   - **IMPORTANT**: After enabling, you should see:
     - A message saying "Public Access Enabled"
     - The R2.dev subdomain listed: `pub-[ACCOUNT_ID].r2.dev`
     - If you DON'T see the subdomain listed, click "Manage Public Access" or "Configure"
   - **If the R2.dev subdomain is NOT shown**:
     - Click "Manage Public Access" or look for "R2.dev Subdomain" option
     - You may need to explicitly enable the R2.dev subdomain
     - Some accounts require you to enable it at the account level first
   - Wait 2-5 minutes after enabling for changes to propagate

3. **Set up custom domain** (optional but recommended for production):
   - Follow Option B above
   - Update `R2_PUBLIC_URL` in `.env.local` to use your custom domain

4. **Configure CORS** for your domain

## CORS Configuration

**This is REQUIRED for images to load in browsers!** Without CORS, you'll get `ERR_CONNECTION_RESET` errors.

### How to Configure CORS:

1. Go to **R2** → Your bucket (`duelicious`) → **Settings**
2. Scroll down to **"CORS Policy"** section
3. Click **"Edit CORS Policy"** or **"Add CORS Policy"**
4. Paste this JSON configuration:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "HEAD", "PUT", "POST"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

**Important Notes:**
- `AllowedOrigins` must have quotes: `["*"]` not `[*]`
- `HEAD` method is REQUIRED - browsers use it for CORS preflight checks
- You can include `PUT` and `POST` if you need them for uploads

**For production**, replace `"*"` in `AllowedOrigins` with your specific domains:
```json
[
  {
    "AllowedOrigins": [
      "http://localhost:3000",
      "https://yourdomain.com",
      "https://www.yourdomain.com"
    ],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

5. Click **Save** or **Update CORS Policy**

### Troubleshooting ERR_CONNECTION_RESET

If you're still getting `ERR_CONNECTION_RESET` errors after enabling public access:

1. **Fix CORS Configuration** - Make sure it includes `HEAD` method:
   - **Allowed Methods**: Must include `GET`, `HEAD` (browsers use HEAD for CORS checks)
   - **Allowed Origins**: Must match exactly:
     - For localhost: `http://localhost:3000` (no trailing slash)
     - If you're using a different port, update it
   - **Allowed Headers**: `*` is fine

2. **Wait for CORS to propagate** (can take 1-5 minutes)

3. **Test the URL directly** in a new incognito/private browser window:
   - Open: `https://pub-44902b2d575f4b0fb1e72c2518519759.r2.dev/duelicious/challenges/1763160239240-dwq37ghfzl.jpg`
   - If it loads in browser but not in your app → CORS issue
   - If it doesn't load in browser → Public access issue

4. **Check browser console** for CORS errors:
   - Open DevTools (F12) → Console tab
   - Look for errors like "CORS policy" or "Access-Control-Allow-Origin"
   - This will tell you exactly what's wrong

5. **Clear browser cache completely**:
   - Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
   - Or clear cache: `Ctrl+Shift+Delete` → Clear cached images

6. **Verify your app's origin matches CORS**:
   - Check what URL you're accessing your app from
   - It must match exactly what's in CORS (e.g., `http://localhost:3000`)
   - If you're using `http://127.0.0.1:3000`, add that to CORS too

7. **Try using `*` for Allowed Origins** (temporary, for testing only):
   - Change CORS to allow all origins: `*`
   - If this works, then it's an origin matching issue
   - Change back to specific origins after testing

8. **Test the URL directly** - This will tell us if it's CORS or public access:
   - Open a new incognito/private browser window
   - Paste this URL directly: `https://pub-44902b2d575f4b0fb1e72c2518519759.r2.dev/duelicious/challenges/1763160773702-ihmzfobyn4q.jpg`
   - **If the image loads**: It's a CORS issue in your app → Check browser console for CORS errors
   - **If you get ERR_CONNECTION_RESET**: It's a public access issue → Check R2 bucket settings

9. **Check Public Access Configuration** (CRITICAL FIX):
   - Go to R2 → Your bucket (`duelicious`) → **Settings** → **Public Access**
   - Make sure it shows: **"Public Access Enabled"**
   - **Look for the R2.dev subdomain section**:
     - It should show: `pub-44902b2d575f4b0fb1e72c2518519759.r2.dev`
     - If it's NOT listed, this is the problem!
   - **If R2.dev subdomain is missing**:
     - Click "Manage Public Access" or "Configure Public Access"
     - Look for "R2.dev Subdomain" toggle or option
     - Enable it explicitly
     - Some accounts need this enabled at account level: **R2** → **Overview** → Look for account-level public access settings
   - **Try disabling and re-enabling**:
     - Toggle Public Access OFF
     - Wait 30 seconds
     - Toggle it back ON
     - Wait 2-3 minutes
     - Check if R2.dev subdomain appears

10. **R2.dev Subdomain Known Issues**:
    - Sometimes R2.dev subdomains have connection issues
    - Try disabling and re-enabling public access
    - Or use a custom domain instead (see step 11)

11. **Use a Custom Domain** (most reliable solution):
    - R2.dev subdomains can be unreliable
    - Go to bucket → **Settings** → **Public Access** → **Connect Domain**
    - Set up a custom domain (e.g., `cdn.yourdomain.com`)
    - Update `R2_PUBLIC_URL` in `.env.local` to use the custom domain
    - This usually resolves connection issues
