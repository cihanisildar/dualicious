# Rate Limiting Implementation Guide

## Overview
This application uses **in-memory rate limiting** to protect endpoints from abuse and spam. The implementation is completely free and requires no external services.

## How It Works

### Architecture
- **In-Memory Storage**: Rate limits are stored in a JavaScript `Map` in server memory
- **Automatic Cleanup**: Expired entries are cleaned up every 60 seconds
- **Identifier-Based**: Each request is tracked by a unique identifier (user ID, email, or IP)

### Rate Limit Configuration

Located in `src/lib/rate-limit.ts`, the following limits are configured:

| Endpoint Type | Limit | Window | Description |
|--------------|-------|--------|-------------|
| **Authentication** (signup/signin) | 5 requests | 15 minutes | Prevents brute force attacks |
| **Upload** | 10 uploads | 1 hour | Prevents spam uploads |
| **Challenge Creation** | 3 challenges | 1 hour | Prevents spam challenges |
| **Challenge Update** | 10 updates | 1 hour | Reasonable update frequency |
| **Review Creation** | 5 reviews | 1 hour | Prevents fake reviews |
| **Attempt Creation** | 20 attempts | 1 hour | Users may try multiple times |

## Implementation Details

### Protected Endpoints

#### 1. Authentication (`src/app/actions/auth.ts`)
- ✅ `signIn()` - Rate limited by email
- ✅ `signInWithCredentials()` - Rate limited by email
- ✅ `signUp()` - Rate limited by email

#### 2. Uploads (`src/app/actions/upload.ts`)
- ✅ `uploadImagesAction()` - Rate limited by user ID
- ✅ `uploadImageAction()` - Rate limited by user ID

#### 3. Challenges (`src/app/actions/challenges.ts`)
- ✅ `createChallenge()` - Rate limited by user ID
- ✅ `updateChallenge()` - Rate limited by user ID
- ✅ `createReview()` - Rate limited by user ID
- ✅ `createAttempt()` - Rate limited by user ID

## Usage Example

```typescript
import { checkRateLimit, RATE_LIMITS } from '@/lib/rate-limit'

export async function myServerAction() {
  // Get user identifier (email, user ID, etc.)
  const identifier = user.email

  // Check rate limit
  const rateLimit = await checkRateLimit(
    `action:name:${identifier}`,
    RATE_LIMITS.AUTH
  )

  // If rate limited, return error
  if (!rateLimit.allowed) {
    return { error: rateLimit.error }
  }

  // Continue with normal logic...
}
```

## Customizing Rate Limits

To adjust rate limits, edit `src/lib/rate-limit.ts`:

```typescript
export const RATE_LIMITS = {
  AUTH: { limit: 5, windowMs: 15 * 60 * 1000 }, // 5 per 15 min
  UPLOAD: { limit: 10, windowMs: 60 * 60 * 1000 }, // 10 per hour
  // Add your own...
}
```

## Limitations

### In-Memory Limitations
1. **Resets on server restart** - Limits reset when the server restarts or redeploys
2. **Single instance only** - Doesn't work across multiple server instances
3. **Memory usage** - Stores data in RAM (minimal impact for most apps)

### When to Upgrade
Consider upgrading to **Upstash Redis** (still free) if you need:
- Persistence across server restarts
- Multi-instance support
- Serverless/edge function support

## Error Messages

When rate limited, users see:
```
"Rate limit exceeded. Please try again in X seconds."
```

The message dynamically calculates remaining time until the window resets.

## Testing Rate Limits

### Manual Testing
1. Sign in/signup 5 times with the same email within 15 minutes
2. Expected: 6th attempt shows rate limit error

### Resetting During Development
Rate limits automatically reset when you restart the dev server (`npm run dev`).

## Security Considerations

### ✅ What's Protected
- Brute force login attempts
- Spam uploads
- Fake review/challenge creation
- API abuse

### ⚠️ What's Not Protected
- DDoS attacks (use Cloudflare or similar)
- Distributed attacks from multiple IPs
- Account enumeration (consider additional measures)

## Future Improvements

If you need more robust rate limiting:

1. **Upgrade to Upstash Redis**
   ```bash
   npm install @upstash/redis @upstash/ratelimit
   ```

2. **Add IP-based rate limiting**
   - Useful for unauthenticated endpoints
   - Requires header parsing (already included in utility)

3. **Add middleware rate limiting**
   - Apply limits at the Next.js middleware level
   - Protects all routes automatically

## Monitoring

Currently, rate limit data is only stored in memory. Consider adding:
- Logging when rate limits are hit
- Analytics to track abuse patterns
- Alerting for suspicious activity

## Support

Rate limiting is working correctly if:
- ✅ Authentication requests are limited after 5 attempts
- ✅ Upload requests are limited after 10 uploads per hour
- ✅ Challenge creation is limited to 3 per hour
- ✅ Users see clear error messages with retry times

For issues, check:
1. Server logs for rate limit errors
2. User ID/email is properly extracted
3. Rate limit configuration in `src/lib/rate-limit.ts`
