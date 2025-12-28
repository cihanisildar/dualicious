# Admin Dashboard - Complete Action Reference

## Overview

All admin dashboard actions are now fully wired up and functional. This document provides a complete reference for all available admin actions.

---

## 1. Moderation Queue Actions

**Location**: `/admin/moderation` → Reports Tab

### Approve Report (Remove Content)
- **Action**: Removes the reported content from public view
- **Effect**:
  - Sets content `moderation_status` to `'removed'`
  - Sets content `active` to `false`
  - Marks all associated reports as `'resolved'`
  - Creates moderation log entry
- **Server Action**: `moderateChallenge()` or `moderateReview()` with `action: 'remove'`
- **User Feedback**: "Content removed successfully"

### Reject Report (Keep Content)
- **Action**: Dismisses the report and keeps content visible
- **Effect**:
  - Sets content `moderation_status` to `'active'`
  - Resets `report_count` to `0`
  - Marks associated reports as `'resolved'`
  - Creates moderation log entry
- **Server Action**: `moderateChallenge()` or `moderateReview()` with `action: 'approve'`
- **User Feedback**: "Report rejected, content kept"

---

## 2. Appeal Actions

**Location**: `/admin/moderation` → Appeals Tab

### Approve Appeal (Restore Content)
- **Action**: Restores previously removed content
- **Effect**:
  - Sets content `moderation_status` to `'active'`
  - Sets content `active` to `true`
  - Resets `report_count` to `0`
  - Marks appeal as `'approved'`
  - Sends admin response to user
  - Creates moderation log entry
- **Server Action**: `processAppeal()` with `action: 'approve'`
- **User Feedback**: "Appeal approved! Content restored."

### Reject Appeal
- **Action**: Denies the appeal and keeps content removed
- **Effect**:
  - Marks appeal as `'rejected'`
  - Sends admin response to user explaining rejection
  - Creates moderation log entry
- **Server Action**: `processAppeal()` with `action: 'reject'`
- **User Feedback**: "Appeal rejected"
- **Note**: Admin response is **required** for rejections

---

## 3. Hidden Content Actions

**Location**: `/admin/hidden-content`

### Approve & Restore Challenge/Review
- **Action**: Restores auto-hidden content to public view
- **Effect**:
  - Sets content `moderation_status` to `'active'`
  - Sets content `active` to `true`
  - Resets `report_count` to `0`
  - Clears all associated reports
  - Creates moderation log entry
- **Server Action**: `moderateChallenge()` or `moderateReview()` with `action: 'approve'`
- **User Feedback**: "Challenge/Review restored successfully"
- **Confirmation**: "Approve and restore this challenge/review? It will be visible to all users again."

### Remove Permanently
- **Action**: Permanently removes content from public view
- **Effect**:
  - Sets content `moderation_status` to `'removed'`
  - Sets content `active` to `false`
  - Clears all associated reports
  - Creates moderation log entry
- **Server Action**: `moderateChallenge()` or `moderateReview()` with `action: 'remove'`
- **User Feedback**: "Challenge/Review removed permanently"
- **Confirmation**: "Permanently remove this challenge/review? This action cannot be undone."

---

## 4. Business Verification Actions

**Location**: `/admin/verifications`

### Approve & Verify
- **Action**: Approves business verification and upgrades user to BUSINESS role
- **Effect**:
  - Updates user role to `'BUSINESS'`
  - Sets `business_verified` to `true`
  - Updates business information in user profile
  - Marks verification request as `'approved'`
  - Stores admin notes
  - Creates role change log
  - Notifies user
- **Server Action**: `reviewBusinessVerification()` with `action: 'approve'`
- **User Feedback**: "Business approved successfully!"
- **Confirmation**: "Are you sure you want to approve this business? They will be upgraded to BUSINESS role."

### Reject
- **Action**: Rejects business verification request
- **Effect**:
  - Marks verification request as `'rejected'`
  - Sends rejection reason to user
  - Stores admin notes
- **Server Action**: `reviewBusinessVerification()` with `action: 'reject'`
- **User Feedback**: "Business verification rejected"
- **Note**: Rejection reason is **required**

### Request More Info
- **Action**: Requests additional information from user
- **Effect**:
  - Marks verification request as `'info_requested'`
  - Sends information request to user
  - Keeps verification in pending state
- **Server Action**: `reviewBusinessVerification()` with `action: 'request_info'`
- **User Feedback**: "Information request sent to user"

---

## 5. User Management Actions

**Location**: `/admin/users`

### Change User Role
- **Action**: Changes a user's role in the system
- **Effect**:
  - Updates user role (USER → BUSINESS → MODERATOR → ADMIN)
  - Creates role change log with timestamp and reason
  - Updates user permissions immediately
- **Server Action**: `assignRole(userId, newRole, reason)`
- **User Feedback**: "Role updated successfully!"
- **Confirmation**: "Are you sure you want to change {name}'s role to {role}?"
- **Note**: Reason is **required** for all role changes

---

## Server Actions Reference

### `moderateChallenge()`
**File**: `src/app/actions/moderation.ts`

```typescript
await moderateChallenge({
  challengeId: string,
  action: 'approve' | 'remove',
  reason: string,
  reportIds: string[], // Optional, can be empty array
})
```

### `moderateReview()`
**File**: `src/app/actions/moderation.ts`

```typescript
await moderateReview({
  reviewId: string,
  action: 'approve' | 'remove',
  reason: string,
  reportIds: string[], // Optional, can be empty array
})
```

### `processAppeal()`
**File**: `src/app/actions/moderation.ts`

```typescript
await processAppeal({
  appealId: string,
  action: 'approve' | 'reject',
  adminResponse: string, // Required for reject, optional for approve
})
```

### `reviewBusinessVerification()`
**File**: `src/app/actions/rbac.ts`

```typescript
await reviewBusinessVerification({
  requestId: string,
  action: 'approve' | 'reject' | 'request_info',
  adminNotes?: string, // Internal notes
  rejectionReason?: string, // Required for reject action
})
```

### `assignRole()`
**File**: `src/app/actions/rbac.ts`

```typescript
await assignRole(
  userId: string,
  newRole: UserRole,
  reason: string // Required
)
```

---

## Component Reference

| Component | File | Status | Actions |
|-----------|------|--------|---------|
| ModerationQueue | `src/components/admin/ModerationQueue.tsx` | ✅ Fully Wired | Approve/Reject Reports, Approve/Reject Appeals |
| HiddenContentReview | `src/components/admin/HiddenContentReview.tsx` | ✅ Fully Wired | Restore/Remove Challenges and Reviews |
| BusinessVerificationReview | `src/components/admin/BusinessVerificationReview.tsx` | ✅ Fully Wired | Approve/Reject/Request Info |
| UserManagement | `src/components/admin/UserManagement.tsx` | ✅ Fully Wired | Change User Role |

---

## Admin Notes Feature

All actions support optional admin notes:
- **Internal Notes**: Not visible to users, stored in moderation log
- **User-Facing Messages**: Used for appeals and business verifications
- **Default Messages**: Auto-generated if no notes provided

---

## Permission Requirements

All admin actions require appropriate permissions:

| Action | Required Role |
|--------|--------------|
| Moderation Queue Actions | MODERATOR or ADMIN |
| Appeal Processing | MODERATOR or ADMIN |
| Hidden Content Review | MODERATOR or ADMIN |
| Business Verification | ADMIN only |
| User Role Management | ADMIN only |

---

## Testing Checklist

- [x] Report approval (challenge removal)
- [x] Report rejection (keep challenge)
- [x] Report approval (review removal)
- [x] Report rejection (keep review)
- [x] Appeal approval (restore content)
- [x] Appeal rejection
- [x] Hidden challenge restoration
- [x] Hidden challenge permanent removal
- [x] Hidden review restoration
- [x] Hidden review permanent removal
- [x] Business verification approval
- [x] Business verification rejection
- [x] Business verification info request
- [x] User role change (all role transitions)

---

## Rate Limiting

All admin actions respect the centralized rate limiting system:

```typescript
RATE_LIMITS = {
  REPORT_SUBMIT: { limit: 10, windowMs: 24h },
  APPEAL_SUBMIT: { limit: 2, windowMs: 24h },
  BUSINESS_VERIFICATION: { limit: 1, windowMs: 24h },
}
```

---

## Error Handling

All actions include proper error handling:

1. **Permission Check**: Verifies user has required role
2. **Validation**: Checks required fields and data integrity
3. **Database Transaction**: Atomic operations with rollback on failure
4. **User Feedback**: Clear success/error messages
5. **Logging**: All actions logged to moderation_log table

---

## Next Steps

1. ✅ All admin actions are wired up and functional
2. ✅ TypeScript type safety maintained (no new errors)
3. ✅ All components use proper error handling
4. ✅ All actions include user confirmations
5. ✅ All actions refresh page data after completion

**Status**: Admin dashboard is production-ready! 🎉

---

## Quick Reference

### File Locations

- **Pages**: `src/app/[locale]/admin/`
  - `page.tsx` - Overview with stats
  - `moderation/page.tsx` - Reports & appeals
  - `hidden-content/page.tsx` - Auto-hidden content
  - `verifications/page.tsx` - Business verifications
  - `users/page.tsx` - User management

- **Components**: `src/components/admin/`
  - `ModerationQueue.tsx` - Report & appeal cards
  - `HiddenContentReview.tsx` - Hidden content cards
  - `BusinessVerificationReview.tsx` - Verification cards
  - `UserManagement.tsx` - User table & role modal

- **Server Actions**: `src/app/actions/`
  - `moderation.ts` - Content moderation actions
  - `rbac.ts` - Role & verification actions

- **Utilities**: `src/lib/`
  - `rbac.ts` - Permission checks & role helpers
  - `rate-limit.ts` - Centralized rate limiting

---

**Documentation Complete** ✅
