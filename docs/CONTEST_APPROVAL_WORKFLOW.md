# Contest Approval Workflow

This document describes the complete contest approval workflow that has been implemented to ensure quality control and moderation of user-submitted contests.

## Overview

The approval workflow ensures that all new contests are reviewed by administrators or moderators before they become visible to users. This helps maintain content quality and prevents inappropriate submissions from appearing on the site.

## How It Works

### 1. Contest Submission
- When a user creates a new contest, it's automatically set to `approval_status: 'pending'`
- The contest is **not visible** to regular users until approved
- Only the contest creator and admins/moderators can see pending contests

### 2. Admin Review
- Admins and moderators can view all pending contests in the admin panel
- They can either:
  - **Approve** the contest (makes it visible to users)
  - **Reject** the contest (with a reason provided to the creator)

### 3. Visibility Rules
- **Regular users**: Can only see contests with `approval_status: 'approved'`
- **Contest creators**: Can see their own contests regardless of approval status
- **Admins/Moderators**: Can see all contests regardless of approval status

## Database Changes

### New Columns Added to `challenges` Table

```sql
-- Approval status: pending, approved, rejected
approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected'))

-- Review tracking
reviewed_by UUID REFERENCES users(id)  -- Who reviewed the contest
reviewed_at TIMESTAMPTZ                -- When it was reviewed
rejection_reason TEXT                  -- Reason for rejection (if applicable)
```

### RLS Policies Updated

- Users can only view approved contests
- Creators can view their own contests regardless of status
- Admins/moderators can view and manage all contests
- Only admins/moderators can update approval status

## API Changes

### New Server Actions

#### `getPendingContests()`
- Returns all contests awaiting approval
- Admin/Moderator only
- Includes creator information

#### `approveContest(contestId, reviewNotes?)`
- Approves a contest for publication
- Logs the approval action
- Admin/Moderator only

#### `rejectContest(contestId, rejectionReason?)`
- Rejects a contest with optional reason
- Logs the rejection action
- Admin/Moderator only

### Updated Actions

#### `createContest()`
- Now sets `approval_status: 'pending'` for new contests
- Contests are not immediately visible

#### `getContests()` and `getContestById()`
- Now filter by `approval_status: 'approved'`
- Only show approved contests to regular users

## UI Components

### `PendingContestsManager`
- Displays all pending contests
- Provides approve/reject actions
- Shows contest details and creator information
- Includes rejection reason dialog

### Updated Admin Moderation Page
- Shows pending contests alongside reports and appeals
- Integrated approval workflow interface
- Real-time updates when contests are approved/rejected

## Migration Instructions

### 1. Run the Database Migration

```bash
# Run the approval workflow migration
psql -h your-supabase-host -U postgres -d postgres -f scripts/database/03-add-approval-workflow.sql
```

### 2. Update Your Application

The following files have been updated:
- `src/app/actions/contests.ts` - Contest creation and queries
- `src/app/actions/moderation.ts` - Approval/rejection functions
- `src/app/admin/moderation/page.tsx` - Admin page updates
- `src/components/admin/ModerationPageClient.tsx` - UI updates
- `src/components/admin/PendingContestsManager.tsx` - New component

### 3. Test the Workflow

```bash
# Run the test script (requires environment variables)
node scripts/test-approval-workflow.mjs
```

## Usage Examples

### For Contest Creators
```typescript
// Creating a contest - automatically set to pending
const result = await createContest({
  title: "My Amazing Contest",
  description: "Win amazing prizes!",
  // ... other fields
})

// Contest will have approval_status: 'pending'
// Not visible to other users until approved
```

### For Admins/Moderators
```typescript
// Get all pending contests
const pendingContests = await getPendingContests()

// Approve a contest
await approveContest(contestId, "Great contest, approved!")

// Reject a contest
await rejectContest(contestId, "Description too vague, please be more specific")
```

## Benefits

1. **Quality Control**: All contests are reviewed before going live
2. **Spam Prevention**: Prevents low-quality or inappropriate content
3. **User Experience**: Users only see approved, high-quality contests
4. **Creator Feedback**: Rejected contests include reasons for improvement
5. **Audit Trail**: All approval/rejection actions are logged

## Monitoring

- Check the admin moderation page regularly for pending contests
- Review rejection reasons to identify common issues
- Monitor approval rates to ensure reasonable processing times

## Future Enhancements

- Email notifications to creators when contests are approved/rejected
- Bulk approval/rejection actions
- Contest submission guidelines and validation
- Auto-approval for trusted users
- Appeal process for rejected contests

## Troubleshooting

### Contest Not Visible After Approval
- Check that `approval_status` is set to `'approved'`
- Verify RLS policies are correctly applied
- Ensure `active = true` and `moderation_status = 'active'`

### Admin Cannot See Pending Contests
- Verify user has `ADMIN` or `MODERATOR` role
- Check RLS policies for admin access
- Ensure `getPendingContests()` function is working

### Migration Issues
- Run the migration script step by step
- Check for existing columns before adding new ones
- Verify all constraints and indexes are created

---

**Note**: This workflow ensures that your platform maintains high content quality while providing a smooth experience for both creators and users.















