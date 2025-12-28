# Role-Based Access Control (RBAC) System Guide

## Overview
A comprehensive role-based access control system that manages user permissions, business verifications, and admin/moderator access.

---

## Role Hierarchy

### 4-Tier Role System:

```
┌──────────────────────────────────────────────────────┐
│  ADMIN (Level 4)                                     │
│  - Full system access                                 │
│  - User management, role assignment                   │
│  - Business verification approval                     │
│  - System configuration                               │
└──────────────────────────────────────────────────────┘
         ↑
┌──────────────────────────────────────────────────────┐
│  MODERATOR (Level 3)                                 │
│  - View moderation queue                              │
│  - Moderate challenges/reviews                        │
│  - Review reports and appeals                         │
│  - View user details (no role assignment)             │
└──────────────────────────────────────────────────────┘
         ↑
┌──────────────────────────────────────────────────────┐
│  BUSINESS (Level 2) - Verified Restaurant Owners     │
│  - All USER permissions +                             │
│  - Featured challenge requests                        │
│  - Business analytics dashboard                       │
│  - Verified badge display                             │
│  - Business profile management                        │
└──────────────────────────────────────────────────────┘
         ↑
┌──────────────────────────────────────────────────────┐
│  USER (Level 1) - Default Role (Contestants)         │
│  - Create/update/delete own challenges                │
│  - Create reviews and attempts                        │
│  - Submit reports and appeals                         │
│  - Participate in all challenges                      │
└──────────────────────────────────────────────────────┘
```

---

## Implementation Steps

### 1. Run Database Migration

```bash
# File: supabase-rbac-migration.sql
```

**What it does:**
- Adds `BUSINESS` role to enum
- Adds business verification columns to users table
- Creates `business_verification_requests` table
- Creates `role_permissions` table
- Sets up auto-upgrade trigger (approved → BUSINESS role)
- Creates helper functions and views

### 2. Files Created

#### Types & Utilities
- `src/types/rbac.ts` - TypeScript interfaces
- `src/lib/rbac.ts` - Role checking utilities

#### Server Actions
- `src/app/actions/rbac.ts` - Role management, business verification

---

## Role Descriptions

| Role | Display Name | Description |
|------|--------------|-------------|
| **USER** | Contestant | Regular users who participate in challenges |
| **BUSINESS** | Verified Business | Verified restaurant/business owners |
| **MODERATOR** | Moderator | Can review reports and moderate content |
| **ADMIN** | Administrator | Full system access and user management |

---

## Permissions System

### Permission Categories:

#### 1. User Permissions
```typescript
'challenge.create'        // Create challenges
'challenge.update_own'    // Update own challenges
'challenge.delete_own'    // Delete own challenges
'review.create'           // Create reviews
'attempt.create'          // Create attempts
'report.submit'           // Submit reports
'appeal.submit'           // Submit appeals
```

#### 2. Business Permissions
```typescript
All USER permissions +
'challenge.featured'      // Request featured status
'analytics.view'          // View business analytics
'business.manage'         // Manage business profile
```

#### 3. Moderator Permissions
```typescript
'moderation.view'         // View moderation queue
'challenge.moderate'      // Moderate challenges
'review.moderate'         // Moderate reviews
'report.review'           // Review reports
'appeal.review'           // Review appeals
'user.view'               // View user details
```

#### 4. Admin Permissions
```typescript
All MODERATOR permissions +
'user.manage'             // Manage users
'role.assign'             // Assign roles
'business.verify'         // Verify businesses
'analytics.view_all'      // View all analytics
'system.configure'        // Configure system
```

---

## Business Verification Flow

### User Journey:

```
1. User submits verification request
   ↓
2. Provide business details:
   - Business name, address, phone, website
   - Business description
   - Verification documents (license, tax ID, etc.)
   - Reason for verification
   ↓
3. Admin reviews request
   ↓
4. Admin Actions:
   - ✅ APPROVE → User becomes BUSINESS role automatically
   - ❌ REJECT → User stays USER, can resubmit
   - 📋 REQUEST INFO → Ask for more details
   ↓
5. If approved:
   - Role changed to BUSINESS
   - business_verified = true
   - Business info copied to profile
   - Verification badge displayed
```

### Submitting Verification Request:

```typescript
import { submitBusinessVerification } from '@/app/actions/rbac'

const result = await submitBusinessVerification({
  businessName: 'Joe's Burger Challenge',
  businessWebsite: 'https://joesburgers.com',
  businessPhone: '+1-555-1234',
  businessAddress: '123 Main St, City, State',
  businessDescription: 'Family restaurant since 1995...',
  businessLicense: 'https://r2.../license.pdf',
  taxIdDocument: 'https://r2.../tax-id.pdf',
  proofOfOwnership: ['https://r2.../proof1.jpg'],
  reason: 'We want to officially list our challenges and engage with customers...'
})
```

**Rate Limits:**
- 1 verification request per day
- Cannot submit if already verified
- Cannot have multiple pending requests

---

## Admin Actions

### 1. Assign Role to User

```typescript
import { assignRole } from '@/app/actions/rbac'

// Promote user to moderator
await assignRole(
  'user-uuid',
  'MODERATOR',
  'Promoting to moderator for community management'
)

// Downgrade moderator to user
await assignRole(
  'user-uuid',
  'USER',
  'Stepping down from moderator role'
)
```

**Restrictions:**
- Only ADMIN can assign roles
- Cannot change own role
- Role hierarchy enforced

### 2. Review Business Verification

```typescript
import { reviewBusinessVerification } from '@/app/actions/rbac'

// Approve verification
await reviewBusinessVerification({
  requestId: 'request-uuid',
  action: 'approve',
  adminNotes: 'Verified business license and ownership documents. Approved.'
})

// Reject verification
await reviewBusinessVerification({
  requestId: 'request-uuid',
  action: 'reject',
  rejectionReason: 'Business license expired. Please resubmit with updated documents.',
  adminNotes: 'Internal note: Suspicious documents'
})

// Request more info
await reviewBusinessVerification({
  requestId: 'request-uuid',
  action: 'request_info',
  adminNotes: 'Please provide proof of ownership and updated tax ID'
})
```

### 3. Get All Users

```typescript
import { getAllUsers, getUsersByRole } from '@/app/actions/rbac'

// Get all users
const allUsers = await getAllUsers()

// Get only verified businesses
const businesses = await getUsersByRole('BUSINESS')

// Get all admins
const admins = await getUsersByRole('ADMIN')
```

---

## Role Checking in Code

### Server-Side (Server Actions)

```typescript
import {
  requireAdmin,
  requireAdminOrModerator,
  requireRole,
  hasRole,
  hasPermission
} from '@/lib/rbac'

// Require admin role (throws error if not admin)
export async function adminOnlyAction() {
  await requireAdmin() // Throws if not admin

  // Your admin code here
}

// Require admin or moderator
export async function moderationAction() {
  await requireAdminOrModerator() // Throws if neither

  // Your moderation code here
}

// Check role without throwing
export async function flexibleAction() {
  const isAdmin = await hasRole('ADMIN')

  if (isAdmin) {
    // Admin-specific logic
  } else {
    // Regular logic
  }
}

// Check specific permission
export async function permissionBasedAction() {
  const canModerate = await hasPermission('challenge.moderate')

  if (!canModerate) {
    return { error: 'No permission' }
  }

  // Action code
}

// Check multiple roles
export async function multiRoleAction() {
  const hasAccess = await hasRole(['ADMIN', 'MODERATOR', 'BUSINESS'])

  if (!hasAccess) {
    return { error: 'Unauthorized' }
  }
}
```

### Client-Side (React Components)

```typescript
'use client'

import { useEffect, useState } from 'react'
import { getCurrentUserWithRole } from '@/lib/rbac'

export function AdminPanel() {
  const [userRole, setUserRole] = useState<string | null>(null)

  useEffect(() => {
    async function checkRole() {
      const { user } = await getCurrentUserWithRole()
      setUserRole(user?.role || null)
    }
    checkRole()
  }, [])

  // Don't render admin content for non-admins
  if (userRole !== 'ADMIN' && userRole !== 'MODERATOR') {
    return <div>Access denied</div>
  }

  return (
    <div>
      <h1>Admin Panel</h1>
      {/* Admin content */}
    </div>
  )
}
```

---

## Role-Based Redirects

### After Login:

```typescript
import { getRoleBasedRedirect } from '@/lib/rbac'

// In your login handler
const { user } = await getCurrentUserWithRole()

if (user) {
  const redirectPath = getRoleBasedRedirect(user.role)
  router.push(redirectPath)
}

// Redirects:
// ADMIN/MODERATOR → /admin/dashboard
// BUSINESS → /business/dashboard
// USER → /contests
```

---

## Database Functions

### Check if user has permission:
```sql
SELECT user_has_permission('user-uuid', 'challenge.moderate');
-- Returns: true/false
```

### Get all user permissions:
```sql
SELECT * FROM get_user_permissions('user-uuid');
-- Returns: Table of permissions
```

### Check if admin/moderator:
```sql
SELECT is_admin_or_moderator('user-uuid');
-- Returns: true/false
```

### Check if verified business:
```sql
SELECT is_verified_business('user-uuid');
-- Returns: true/false
```

---

## Rate Limits

| Action | Limit | Window |
|--------|-------|--------|
| Business Verification Request | 1 | 24 hours |
| Role Assignment (admin) | No limit | - |

---

## Security Features

### Row Level Security (RLS)

**Business Verification Requests:**
- Users can view their own requests
- Admins/Moderators can view all requests
- Users can create requests
- Only Admins can update requests

**Role Permissions:**
- Everyone can read permissions (to check access)
- Only system can update permissions

### Protection Mechanisms

1. **Self-Protection**
   - Cannot change own role
   - Cannot deactivate own account

2. **Role Hierarchy**
   - Higher roles can manage lower roles
   - ADMIN (4) > MODERATOR (3) > BUSINESS (2) > USER (1)
   - Cannot promote someone to your level or higher

3. **Automatic Verification**
   - Database trigger auto-upgrades role on approval
   - Business info auto-copied to user profile
   - Verification date automatically recorded

4. **Audit Trail**
   - All role changes logged in moderation_log
   - Verification reviewer recorded
   - Timestamps for all actions

---

## Admin Dashboard Features

### Pending Actions Queue:

```typescript
import { getPendingBusinessVerifications } from '@/app/actions/rbac'

const { data: pending } = await getPendingBusinessVerifications()

// Shows:
// - User details (name, email, avatar)
// - Business information
// - Verification documents
// - Request reason
// - Submission date
```

### User Management:

```typescript
import { getAllUsers } from '@/app/actions/rbac'

const { data: users } = await getAllUsers()

// For each user, display:
// - Role badge
// - Challenges created count
// - Reviews created count
// - Reports submitted count
// - Account created date
// - Last activity
```

---

## UI Components (To Create)

### 1. Role Badge Component
```tsx
<RoleBadge role={user.role} />
// Displays colored badge: Admin (red), Moderator (purple), Business (green), User (blue)
```

### 2. Business Verification Form
```tsx
<BusinessVerificationForm />
// Multi-step form for verification request
```

### 3. Admin User Table
```tsx
<AdminUserTable users={users} />
// Sortable table with role assignment dropdown
```

### 4. Verification Review Panel
```tsx
<VerificationReviewPanel request={request} />
// Show docs, approve/reject buttons
```

---

## Testing

### Manual Testing:

**Test Role Assignment:**
```bash
1. Create test accounts for each role
2. Login as admin
3. Navigate to /admin/users
4. Change user's role
5. Verify permissions change
6. Test access to protected routes
```

**Test Business Verification:**
```bash
1. Login as USER
2. Submit business verification with docs
3. Login as ADMIN
4. Review and approve request
5. Verify user auto-upgraded to BUSINESS
6. Check business badge appears
7. Test business-only features
```

**Test Permission Checks:**
```bash
1. Login as USER
2. Try to access /admin/dashboard → blocked
3. Login as MODERATOR
4. Access /admin/moderation → allowed
5. Try to assign roles → blocked (admin only)
```

---

## Best Practices

### For Admins:

1. **Verify Thoroughly** - Check all documents before approving
2. **Document Decisions** - Always add admin notes
3. **Use Role Hierarchy** - Don't over-promote users
4. **Monitor Activity** - Watch for abuse of business features
5. **Regular Audits** - Review role assignments monthly

### For Businesses:

1. **Provide Real Info** - Use legitimate business details
2. **Upload Clear Docs** - High-quality verification documents
3. **Be Patient** - Reviews take 2-3 business days
4. **Maintain Status** - Keep business info updated

### For Developers:

1. **Always Use requireRole()** - Don't skip permission checks
2. **Check on Server** - Never trust client-side role checks
3. **Log Actions** - Record all role/permission changes
4. **Test Thoroughly** - Test all role combinations
5. **Use Type Safety** - TypeScript types for roles/permissions

---

## Future Enhancements

### Potential Improvements:

1. **Email Notifications**
   - Notify on role assignment
   - Notify on business verification status
   - Weekly digest for admins

2. **Business Analytics**
   - Challenge performance stats
   - User engagement metrics
   - Revenue tracking (if applicable)

3. **Moderator Tools**
   - Bulk actions on reports
   - Quick-action buttons
   - Moderation statistics

4. **Custom Roles**
   - Allow creating custom roles
   - Fine-grained permission assignment
   - Role templates

5. **Business Tiers**
   - Free tier (current BUSINESS)
   - Premium tier (featured challenges)
   - Enterprise tier (custom branding)

---

## Summary

✅ **4-tier role system** (USER, BUSINESS, MODERATOR, ADMIN)
✅ **Business verification flow** with document upload
✅ **Permission-based access control**
✅ **Automatic role upgrade** on verification approval
✅ **Admin user management** tools
✅ **Role hierarchy** for security
✅ **Rate limiting** on verification requests
✅ **Full audit trail** of all actions
✅ **Type-safe** role checking utilities
✅ **Protected routes** for admin/business areas

Your application now has enterprise-grade role management! 🎉
