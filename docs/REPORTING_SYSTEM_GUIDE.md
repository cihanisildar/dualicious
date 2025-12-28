# Reporting & Moderation System Implementation Guide

## Overview
A comprehensive 3-tier reporting system that prevents abuse, protects legitimate content, and provides fair moderation with appeals.

## System Architecture

### Industry-Standard Approach
Following best practices from YouTube, Facebook, Reddit, Airbnr, and Uber:
- ✅ **Report threshold auto-action** (5 reports = auto-hide)
- ✅ **Multiple report categories** (spam, fake, dangerous, etc.)
- ✅ **Admin review queue** (no auto-delete, only hide)
- ✅ **Appeal system** (creators can contest decisions)
- ✅ **Abuse detection** (prevents report spam)
- ✅ **Audit trail** (full moderation log)

---

## Implementation Steps

### 1. Database Migration

Run the migration SQL in your Supabase SQL Editor:

```bash
# File: supabase-reporting-migration.sql
```

**What it creates:**
- `reports` table - User reports
- `moderation_log` table - Audit trail of all actions
- `appeals` table - User appeals
- Enums: `report_type`, `report_status`, `moderation_action`
- Columns added: `report_count`, `moderation_status` to `challenges` and `reviews`
- Auto-hide trigger at 5 reports
- Abuse detection function

### 2. Files Created

#### Types & Validation
- `src/types/reporting.ts` - TypeScript interfaces
- `src/lib/validations/reporting.ts` - Zod schemas

#### Server Actions
- `src/app/actions/reporting.ts` - Report submission, appeals
- `src/app/actions/moderation.ts` - Admin moderation actions

---

## Features

### 🔴 Report Submission

**Rate Limits:**
- 10 reports per day per user
- Prevents single user from reporting too much

**Report Types:**
1. **Spam** - Fake/spam content
2. **Inappropriate** - Offensive content
3. **Dangerous** - Health risk challenges
4. **Fake** - False information
5. **Duplicate** - Duplicate entries
6. **Other** - General issues

**Validations:**
- ✅ Minimum 10 characters reason
- ✅ Cannot report own content
- ✅ Cannot report same item twice
- ✅ Abuse detection (>10 reports in 24h = blocked)

**Usage:**
```typescript
import { submitReport } from '@/app/actions/reporting'

const result = await submitReport({
  challengeId: 'uuid',
  reportType: 'spam',
  reason: 'This is clearly fake spam content...'
})
```

---

### ⚡ Auto-Hide System

**3-Tier Status:**
1. **1-4 reports**: `moderation_status = 'flagged'` (visible, marked)
2. **5+ reports**: `moderation_status = 'hidden'` (auto-hidden, sent to queue)
3. **Admin action**: `'removed'` or `'active'`

**What happens at 5 reports:**
```sql
-- Triggered automatically by database
UPDATE challenges
SET moderation_status = 'hidden',
    active = false
WHERE report_count >= 5;

-- Logged automatically
INSERT INTO moderation_log (action, reason)
VALUES ('auto_hidden', 'Automatically hidden due to 5+ reports');
```

---

### 👮 Admin Moderation

**Actions:**
- **Approve** - Content is legit, restore it, reset reports
- **Remove** - Content violates rules, keep hidden
- **Restore** - Re-activate after appeal

**Who can moderate:**
- Users with role `'ADMIN'` or `'MODERATOR'`

**Usage:**
```typescript
import { moderateChallenge } from '@/app/actions/moderation'

// Approve a challenge (restore it)
await moderateChallenge({
  challengeId: 'uuid',
  action: 'approve',
  reason: 'Reviewed - content is legitimate',
  reportIds: ['report-uuid-1', 'report-uuid-2'] // Mark reports as rejected
})

// Remove a challenge
await moderateChallenge({
  challengeId: 'uuid',
  action: 'remove',
  reason: 'Violates community guidelines',
  reportIds: ['report-uuid-1']
})
```

---

### 📝 Appeal System

**Rate Limits:**
- 2 appeals per day per user

**Validations:**
- ✅ Minimum 20 characters explanation
- ✅ Can only appeal own content
- ✅ Only hidden/removed content can be appealed
- ✅ No duplicate pending appeals

**Usage:**
```typescript
import { submitAppeal } from '@/app/actions/reporting'

await submitAppeal({
  challengeId: 'uuid',
  reason: 'This challenge is legitimate. We are a real restaurant...',
  evidence: 'Link to our website: https://... Photos: ...'
})
```

**Admin Processing:**
```typescript
import { processAppeal } from '@/app/actions/moderation'

// Approve appeal (restore content)
await processAppeal({
  appealId: 'uuid',
  action: 'approve',
  adminResponse: 'Appeal approved. Content verified as legitimate.'
})

// Reject appeal
await processAppeal({
  appealId: 'uuid',
  action: 'reject',
  adminResponse: 'Appeal rejected. Content still violates guidelines.'
})
```

---

### 🛡️ Abuse Prevention

**Report Abuse Detection:**
```typescript
import { checkReportAbuse } from '@/app/actions/reporting'

const check = await checkReportAbuse(userId)
// Returns: { isAbuse: boolean, reportCount24h: number, reportCount7d: number }

if (check.isAbuse) {
  // User submitted >10 reports in 24 hours
  // Block them from reporting
}
```

**Built-in protections:**
- ✅ Cannot report own content
- ✅ Cannot report same item twice
- ✅ Max 10 reports per day
- ✅ Auto-block if >10 reports in 24h
- ✅ Database constraint prevents duplicate reports

---

## Admin Dashboard Integration

### Get Moderation Queue
```typescript
import { getModerationQueue } from '@/app/actions/moderation'

const queue = await getModerationQueue()
// Returns:
// {
//   hiddenChallenges: [...],    // Auto-hidden challenges
//   hiddenReviews: [...],        // Auto-hidden reviews
//   pendingAppeals: [...],       // Pending appeals
//   pendingReports: [...]        // Pending reports
// }
```

### Get Moderation History
```typescript
import { getModerationHistory } from '@/app/actions/moderation'

const history = await getModerationHistory(50) // Last 50 actions
// Returns full audit trail with moderator info
```

---

## User Experience

### For Regular Users

**Reporting a challenge:**
1. User sees "Report" button on challenge page
2. Select report type (spam, fake, dangerous, etc.)
3. Write detailed reason (min 10 chars)
4. Submit report
5. Message: "Report submitted successfully. Our team will review it shortly."

**If content gets hidden:**
- Challenge disappears from listings
- Still visible to creator with notice: "This challenge is currently under review"

**Appealing a hidden challenge:**
1. Creator sees notice: "Your challenge was hidden due to reports"
2. Click "Appeal" button
3. Write detailed explanation (min 20 chars)
4. Optionally add evidence (links, photos)
5. Submit appeal
6. Wait for admin review

### For Admins/Moderators

**Daily workflow:**
1. Check moderation queue (`/admin/moderation`)
2. Review hidden challenges/reviews with report counts
3. Read report reasons
4. Make decision:
   - **Approve** → Restore content, mark reports as invalid
   - **Remove** → Keep hidden, mark reports as valid
5. Review appeals
6. Respond to appellant with decision

---

## Rate Limits Summary

| Action | Limit | Window |
|--------|-------|--------|
| Submit Report | 10 | 24 hours |
| Submit Appeal | 2 | 24 hours |
| Report Abuse Threshold | 10 | 24 hours |

---

## Database Schema

### Reports Table
```sql
id, challenge_id, review_id, reporter_id, report_type, reason,
status, reviewed_by, reviewed_at, admin_notes, created_at
```

### Moderation Log Table
```sql
id, challenge_id, review_id, action, moderator_id, reason,
report_id, previous_state, created_at
```

### Appeals Table
```sql
id, challenge_id, review_id, appellant_id, reason, evidence,
status, reviewed_by, reviewed_at, admin_response, created_at
```

### New Columns
```sql
-- challenges table
report_count INTEGER DEFAULT 0
moderation_status TEXT ('active', 'flagged', 'hidden', 'removed')

-- reviews table
report_count INTEGER DEFAULT 0
moderation_status TEXT ('active', 'flagged', 'hidden', 'removed')
```

---

## Testing

### Manual Testing

**Test report submission:**
```bash
1. Create 2 test user accounts
2. User 1: Create a challenge
3. User 2: Report the challenge 5 times (will fail - can only report once)
4. Create 4 more users, each report once
5. After 5th report: Challenge should auto-hide
6. Check moderation queue as admin
```

**Test appeal system:**
```bash
1. As creator of hidden challenge, submit appeal
2. As admin, view pending appeals
3. Approve or reject appeal
4. Verify content is restored (if approved)
```

**Test abuse detection:**
```bash
1. Try to submit 11 reports in 1 day
2. 11th report should fail with rate limit error
```

---

## Security Features

### Row Level Security (RLS)

**Reports:**
- Users can view their own reports
- Admins/Moderators can view all reports
- Users can create reports
- Only admins can update reports

**Moderation Log:**
- Only admins/moderators can view

**Appeals:**
- Users can view their own appeals
- Admins/Moderators can view all appeals
- Users can create appeals for their content
- Only admins can update appeals

---

## Preventing Malicious Reporting

### Protection Mechanisms

1. **Rate Limiting**
   - Max 10 reports/day prevents spam
   - Abuse detection blocks serial reporters

2. **Duplicate Prevention**
   - Database constraint: One report per user per item
   - Cannot report same thing twice

3. **Self-Reporting Block**
   - Cannot report own content
   - Verified at database level

4. **Admin Review Required**
   - No auto-delete, only auto-hide
   - Human verification before permanent removal

5. **Appeal System**
   - Creators can contest false reports
   - Fair process for legitimate content

6. **Audit Trail**
   - Every action logged in `moderation_log`
   - Moderator accountability

---

## Monitoring & Analytics

### Key Metrics to Track

```sql
-- Most reported challenges
SELECT c.id, c.title, c.report_count, c.moderation_status
FROM challenges c
WHERE c.report_count > 0
ORDER BY c.report_count DESC
LIMIT 20;

-- Users who report frequently
SELECT reporter_id, u.name, COUNT(*) as total_reports
FROM reports r
JOIN users u ON r.reporter_id = u.id
GROUP BY reporter_id, u.name
ORDER BY total_reports DESC
LIMIT 20;

-- Moderation actions by admin
SELECT m.name, COUNT(*) as actions_taken
FROM moderation_log ml
JOIN users m ON ml.moderator_id = m.id
GROUP BY m.name
ORDER BY actions_taken DESC;

-- Appeal success rate
SELECT
  status,
  COUNT(*) as count,
  ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER(), 2) as percentage
FROM appeals
WHERE status IN ('approved', 'rejected')
GROUP BY status;
```

---

## Best Practices

### For Admins

1. **Review regularly** - Check moderation queue daily
2. **Be fair** - Read all evidence before deciding
3. **Document decisions** - Always add admin notes
4. **Respond to appeals** - Provide clear feedback
5. **Watch for patterns** - Track repeat offenders

### For Users

1. **Report responsibly** - Only report genuine violations
2. **Be specific** - Provide detailed reasons
3. **Don't spam** - Multiple reports won't help
4. **Use appeals** - Contest false reports properly
5. **Provide evidence** - Include links/photos in appeals

---

## Future Enhancements

### Potential Improvements

1. **Email notifications**
   - Notify creators when reported/hidden
   - Notify reporters when action taken
   - Notify on appeal decisions

2. **Report categories analytics**
   - Track most common report types
   - Identify problem areas

3. **Reputation system**
   - Weight reports from trusted users more
   - Flag users with high false report rate

4. **Automated detection**
   - ML to detect spam/fake content
   - Auto-flag suspicious submissions

5. **Community moderation**
   - Trusted users can review reports
   - Voting system for community decisions

---

## Support

### Troubleshooting

**Reports not working?**
- Check database migration ran successfully
- Verify RLS policies are enabled
- Check user authentication

**Auto-hide not triggering?**
- Verify trigger is created: `update_report_count_trigger`
- Check `report_count` column exists
- Test with 5 different users

**Admin can't moderate?**
- Verify user has role `'ADMIN'` or `'MODERATOR'`
- Check RLS policies on moderation tables

---

## Summary

✅ **Complete reporting system** with 3-tier status
✅ **Auto-hide at 5 reports** to prevent abuse
✅ **Admin moderation queue** for review
✅ **Appeal system** for false reports
✅ **Rate limiting** to prevent spam
✅ **Abuse detection** for serial reporters
✅ **Full audit trail** for accountability
✅ **Industry-standard approach** proven at scale

Your application now has professional-grade content moderation! 🎉
