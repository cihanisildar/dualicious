# 🔒 Admin Security Configuration Guide

Complete security setup and best practices for Chompetition admin dashboard.

---

## 📋 Table of Contents

1. [Security Overview](#security-overview)
2. [Multi-Layer Protection](#multi-layer-protection)
3. [Configuration Steps](#configuration-steps)
4. [Rate Limiting](#rate-limiting)
5. [Database Security (RLS)](#database-security-rls)
6. [IP Whitelisting](#ip-whitelisting)
7. [Audit Log Monitoring](#audit-log-monitoring)
8. [Session Management](#session-management)
9. [Security Headers](#security-headers)
10. [Incident Response](#incident-response)
11. [Testing Security](#testing-security)

---

## Security Overview

The admin dashboard implements **Defense in Depth** - multiple independent security layers that protect your admin panel from unauthorized access.

### Security Layers

```
┌─────────────────────────────────────────┐
│ Layer 1: Middleware (Rate Limiting)    │ ← Request arrives
├─────────────────────────────────────────┤
│ Layer 2: Middleware (Authentication)   │ ← Check session
├─────────────────────────────────────────┤
│ Layer 3: Middleware (Authorization)    │ ← Check role
├─────────────────────────────────────────┤
│ Layer 4: Layout Auth Check             │ ← Server component
├─────────────────────────────────────────┤
│ Layer 5: Server Action RBAC            │ ← Action execution
├─────────────────────────────────────────┤
│ Layer 6: Database RLS Policies         │ ← Database level
└─────────────────────────────────────────┘
```

---

## Multi-Layer Protection

### Layer 1: Middleware Protection
**File:** `src/middleware/adminAuth.ts`

- Intercepts ALL `/admin/*` requests
- Rate limiting (60 requests/minute)
- IP address tracking
- Session validation
- Role verification from database
- Security headers injection

### Layer 2: Layout Authentication
**File:** `src/app/admin/layout.tsx`

- Server-side authentication
- Role check (ADMIN or MODERATOR)
- Automatic redirect for unauthorized users
- Wraps all admin pages

### Layer 3: Server Actions
**Files:** `src/app/actions/rbac.ts`, `src/app/actions/moderation.ts`

- Every admin action verifies permissions
- Uses `requireAdmin()` and `requireAdminOrModerator()`
- Rate limiting on sensitive operations
- Audit logging

### Layer 4: Database RLS
**File:** `scripts/database/admin-security-policies.sql`

- Row-level security policies
- Prevents direct database manipulation
- Enforces role-based access at SQL level

---

## Configuration Steps

### Step 1: Enable Rate Limiting (Already Configured ✅)

Rate limiting is automatically enabled for all admin routes. No configuration needed.

**Limits:**
- General admin requests: 60/minute
- Role changes: 10 per 5 minutes
- Moderation actions: 100/minute

### Step 2: Apply Database RLS Policies

Run the SQL script in your Supabase dashboard:

1. Go to Supabase Dashboard → SQL Editor
2. Open `scripts/database/admin-security-policies.sql`
3. Execute the entire script
4. Verify policies are active:

```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;
```

### Step 3: Configure Session Timeout

In Supabase Dashboard:

1. Go to **Authentication → Settings**
2. Set **JWT expiry**: `3600` (1 hour for admin sessions)
3. Enable **Refresh Token Rotation**: ✅ On
4. Set **Refresh Token Reuse Interval**: `10` seconds

### Step 4: Enable IP Whitelisting (Optional)

To restrict admin access to specific IP addresses:

1. Create `.env.local` file:

```env
# Comma-separated list of allowed IPs for admin panel
ADMIN_ALLOWED_IPS=123.456.789.0,98.765.432.1
```

2. Uncomment IP whitelist code in `src/middleware/adminAuth.ts` (lines 32-38)

3. Restart your dev server

**Warning:** Only use IP whitelisting if admins have static IPs!

### Step 5: Set Up Audit Monitoring

Create a cron job or scheduled task to check for suspicious activity:

```typescript
// Add to your monitoring script or API route
import { detectSuspiciousActivity } from '@/lib/audit-monitor'

// Run every 15 minutes
setInterval(async () => {
  const alerts = await detectSuspiciousActivity()

  if (alerts.length > 0) {
    // Send to monitoring service or email admin team
    console.log('🚨 Security Alerts:', alerts)
    // TODO: Integrate with your alerting system
  }
}, 15 * 60 * 1000)
```

---

## Rate Limiting

### Current Limits

| Action | Limit | Window | Purpose |
|--------|-------|--------|---------|
| Admin routes (general) | 60 | 1 minute | Prevent DoS attacks |
| Admin login attempts | 5 | 15 minutes | Prevent brute force |
| Moderation actions | 100 | 1 minute | Allow bulk operations |
| Role changes | 10 | 5 minutes | Prevent accidents |

### How It Works

```typescript
// Automatic in middleware
const rateLimitKey = `admin:${clientIp}`
const rateLimit = rateLimiter.check(
  rateLimitKey,
  RATE_LIMITS.ADMIN_GENERAL.limit,
  RATE_LIMITS.ADMIN_GENERAL.windowMs
)
```

### Customizing Limits

Edit `src/lib/rate-limit.ts`:

```typescript
export const RATE_LIMITS = {
  // ... existing limits
  ADMIN_GENERAL: { limit: 120, windowMs: 60 * 1000 }, // Increase to 120/min
}
```

---

## Database Security (RLS)

### What is RLS?

Row Level Security enforces access control at the **database level**, making it impossible to bypass via API manipulation.

### Key Policies

1. **Users Table**
   - Only admins can modify user roles
   - Users can view their own profile
   - Admins/moderators can view all users

2. **Moderation Log**
   - Only admins/moderators can create/view logs
   - Logs **cannot be deleted** (audit trail)

3. **Reports & Appeals**
   - Users see their own reports/appeals
   - Admins/moderators see everything
   - Only admins/moderators can update status

4. **Audit Log** (auto-created by SQL script)
   - Only admins can view
   - Tracks all role changes
   - Immutable (cannot be modified/deleted)

### Testing RLS

```sql
-- Should return true for enabled tables
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public' AND rowsecurity = true;

-- View all policies
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public';
```

---

## IP Whitelisting

### When to Use

✅ **Use when:**
- Admins work from office with static IP
- High-security requirement (banking, healthcare)
- Want to restrict access to specific locations

❌ **Don't use when:**
- Admins work remotely from various locations
- Using mobile/roaming connections
- IPs change frequently (residential ISPs)

### Configuration

1. **Find your IP address:**
   ```bash
   curl https://api.ipify.org
   ```

2. **Add to `.env.local`:**
   ```env
   ADMIN_ALLOWED_IPS=YOUR_OFFICE_IP,YOUR_HOME_IP
   ```

3. **Uncomment code in `src/middleware/adminAuth.ts`:**
   ```typescript
   const ADMIN_ALLOWED_IPS = process.env.ADMIN_ALLOWED_IPS?.split(',') || []
   if (ADMIN_ALLOWED_IPS.length > 0 && !ADMIN_ALLOWED_IPS.includes(clientIp)) {
     console.warn(`Blocked admin access from unauthorized IP: ${clientIp}`)
     return NextResponse.redirect(new URL('/contests', request.url))
   }
   ```

---

## Audit Log Monitoring

### Using the Audit Monitor

```typescript
import {
  detectSuspiciousActivity,
  getAdminActivitySummary,
  getUserAuditTrail,
  logSecurityEvent
} from '@/lib/audit-monitor'

// Check for suspicious activity
const alerts = await detectSuspiciousActivity()
// Returns: SecurityAlert[]

// Get activity summary
const summary = await getAdminActivitySummary(24) // Last 24 hours
// Returns: { totalActions, actionsByType, actionsByUser, recentAlerts }

// Get user's audit trail
const trail = await getUserAuditTrail('user-id-here')
// Returns: AuditLogEntry[]

// Log custom security event
await logSecurityEvent({
  userId: 'admin-id',
  action: 'suspicious_login',
  severity: 'high',
  details: 'Login from unusual location',
  metadata: { ip: '123.456.789.0', country: 'Unknown' }
})
```

### Automated Monitoring

Create an API route for monitoring:

```typescript
// src/app/api/admin/security-check/route.ts
import { detectSuspiciousActivity } from '@/lib/audit-monitor'
import { requireAdmin } from '@/lib/rbac'

export async function GET() {
  await requireAdmin()

  const alerts = await detectSuspiciousActivity()

  return Response.json({
    status: alerts.length === 0 ? 'safe' : 'alert',
    alerts,
    timestamp: new Date().toISOString()
  })
}
```

### Alert Types

| Type | Severity | Threshold |
|------|----------|-----------|
| Rapid role changes | High | 5+ in 1 hour |
| Brute force attempts | Critical | 3+ unauthorized attempts |
| Mass deletions | High | 20+ items in 1 hour |
| After-hours activity | Medium | 5+ actions 10PM-6AM |

---

## Session Management

### Supabase Session Configuration

**Recommended Settings:**

```
JWT Expiry: 3600 seconds (1 hour)
Refresh Token Expiry: 2592000 seconds (30 days)
Refresh Token Rotation: Enabled
Enable Manual Linking: Disabled
```

### Force Session Refresh

```typescript
// In your auth code
const { data, error } = await supabase.auth.refreshSession()
```

### Session Timeout Handling

The middleware automatically handles expired sessions:
- Expired session → Redirect to `/auth/signin`
- Invalid token → Redirect to `/auth/signin`
- Missing session → Redirect to `/auth/signin`

---

## Security Headers

The following security headers are automatically added to all admin routes:

```typescript
'X-Content-Type-Options': 'nosniff'           // Prevent MIME sniffing
'X-Frame-Options': 'DENY'                     // Prevent clickjacking
'X-XSS-Protection': '1; mode=block'           // XSS protection
'Referrer-Policy': 'strict-origin-when-cross-origin'  // Referrer control
```

### Adding CSP (Content Security Policy)

For even stricter security, add CSP header:

```typescript
// In src/middleware/adminAuth.ts
response.headers.set('Content-Security-Policy',
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';"
)
```

---

## Incident Response

### If You Detect a Breach

1. **Immediate Actions (First 5 minutes)**
   - Freeze all admin accounts: Update `users` table to set `role = 'USER'` temporarily
   - Document what happened
   - Preserve evidence (don't delete logs!)

2. **Investigation (First hour)**
   - Check `audit_log` table for unauthorized changes
   - Review `moderation_log` for suspicious activity
   - Identify compromised accounts
   - Check for data exfiltration

3. **Remediation (First 24 hours)**
   - Reset passwords for all admin accounts
   - Review and remove any unauthorized role changes
   - Patch the security hole
   - Restore from backup if needed

4. **Post-Incident (Week 1)**
   - Write incident report
   - Update security policies
   - Train team on new procedures
   - Consider security audit

### Emergency SQL Queries

```sql
-- Freeze all admin accounts
UPDATE users SET role = 'USER' WHERE role IN ('ADMIN', 'MODERATOR');

-- View all role changes in last 24 hours
SELECT * FROM audit_log
WHERE action = 'role_change'
AND created_at >= NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;

-- View all admin actions in last 24 hours
SELECT * FROM moderation_log
WHERE created_at >= NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;
```

---

## Testing Security

### Manual Tests

**Test 1: Unauthorized Access**
```
1. Log out
2. Navigate to /admin
3. Expected: Redirected to /auth/signin ✅
```

**Test 2: Regular User Access**
```
1. Log in as regular USER
2. Navigate to /admin
3. Expected: Redirected with "unauthorized" error ✅
```

**Test 3: Rate Limiting**
```
1. Make 61 requests to /admin in 1 minute
2. Expected: 61st request blocked with rate limit error ✅
```

**Test 4: Session Expiry**
```
1. Log in as admin
2. Wait for session to expire (or manually delete session)
3. Try to access /admin
4. Expected: Redirected to login ✅
```

### Automated Tests (Recommended)

Create test file `tests/admin-security.test.ts`:

```typescript
import { describe, it, expect } from '@jest/globals'

describe('Admin Security', () => {
  it('should block unauthenticated access', async () => {
    const response = await fetch('http://localhost:3000/admin')
    expect(response.status).toBe(307) // Redirect
  })

  it('should enforce rate limiting', async () => {
    // Make 61 requests
    const promises = Array(61).fill(null).map(() =>
      fetch('http://localhost:3000/admin')
    )
    const responses = await Promise.all(promises)

    const blockedCount = responses.filter(r => r.status === 429).length
    expect(blockedCount).toBeGreaterThan(0)
  })
})
```

---

## Security Checklist

Use this checklist before going to production:

### Pre-Production

- [ ] Run `admin-security-policies.sql` in Supabase
- [ ] Verify RLS is enabled on all tables
- [ ] Configure session timeout (1 hour for admins)
- [ ] Enable HTTPS on production domain
- [ ] Set strong admin passwords (16+ characters)
- [ ] Enable 2FA for admin accounts (Supabase supports this)
- [ ] Test all security layers manually
- [ ] Set up automated monitoring
- [ ] Document incident response procedures
- [ ] Train team on security best practices

### Optional (High Security)

- [ ] Enable IP whitelisting
- [ ] Add CSP headers
- [ ] Set up external monitoring (Sentry, LogRocket)
- [ ] Enable database audit logging
- [ ] Set up automated backups
- [ ] Create disaster recovery plan
- [ ] Conduct security audit
- [ ] Enable WAF (Web Application Firewall)

### Ongoing (Monthly)

- [ ] Review audit logs for suspicious activity
- [ ] Check for failed login attempts
- [ ] Verify RLS policies are still active
- [ ] Update dependencies (security patches)
- [ ] Review admin user list (remove inactive admins)
- [ ] Test incident response procedures
- [ ] Review rate limit effectiveness

---

## FAQ

**Q: Can regular users bypass the admin security?**
A: No. There are 6 independent layers - even if one fails, the others prevent access.

**Q: What if an admin account is compromised?**
A: The audit log tracks all actions. You can see exactly what was changed and revert it. The attacker still can't escalate privileges due to RLS policies.

**Q: Is rate limiting enough to prevent attacks?**
A: No, it's just one layer. Use all layers together for maximum security.

**Q: Should I enable IP whitelisting?**
A: Only if your admins have static IPs. Otherwise, it will lock out legitimate admins.

**Q: How do I add a new admin?**
A: Use the admin panel's user management page or run SQL:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'newadmin@example.com';
```

**Q: Can I use this security setup for other protected routes?**
A: Yes! Copy the pattern from `adminAuth.ts` and create similar middleware for other protected areas.

---

## Support

For security issues:
1. DO NOT create public GitHub issues
2. Email: security@yourcompany.com
3. Include: Description, steps to reproduce, impact assessment

For questions:
1. Check this documentation first
2. Search closed issues on GitHub
3. Create new issue with [Security] tag

---

## Updates

- **2025-01-29**: Initial security implementation
  - Added middleware authentication
  - Implemented rate limiting
  - Created RLS policies
  - Built audit monitoring system

---

**Remember: Security is an ongoing process, not a one-time setup!**

Stay vigilant, monitor logs regularly, and keep dependencies updated.
