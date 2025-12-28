# Reporting System Fix Guide

## Overview
This guide walks you through applying the critical fixes to your reporting system.

## Issues Fixed

1. ✅ **Missing `check_report_abuse` function** - Report submissions will now work
2. ✅ **Schema mismatch in moderation_log** - Auto-hide trigger will now work
3. ✅ **Appeals logging errors** - Logging will use correct schema
4. ✅ **Added helper functions** - Report stats and reset functions for admins

---

## Step 1: Run the Migration

### Option A: Via Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Open the file: `scripts/database/06-fix-reporting-system.sql`
4. Copy the entire contents
5. Paste into the SQL Editor
6. Click **Run**
7. Check for success messages in the output

### Option B: Via Command Line

```bash
# If you have Supabase CLI installed
supabase db execute < scripts/database/06-fix-reporting-system.sql
```

---

## Step 2: Verify the Migration

After running the migration, verify everything is set up correctly:

### Check 1: Verify Functions Exist

Run this query in SQL Editor:

```sql
-- Check if functions exist
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
AND routine_name IN (
  'check_report_abuse',
  'handle_report_submission',
  'get_report_stats',
  'reset_report_count'
);
```

**Expected Output:** Should show 4 functions

### Check 2: Verify Trigger Exists

```sql
-- Check if trigger exists
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'trigger_auto_hide_on_reports';
```

**Expected Output:** Should show the trigger on the `reports` table

### Check 3: Verify moderation_log Schema

```sql
-- Check moderation_log columns
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'moderation_log'
ORDER BY ordinal_position;
```

**Expected Output:** Should include both `challenge_id` and `review_id` columns

---

## Step 3: Test the Reporting System

### Test 1: Submit a Report

1. Go to any challenge page as a logged-in user
2. Click the **Report** button
3. Select a report type (e.g., "Spam")
4. Enter a reason (at least 10 characters)
5. Submit the report

**Expected Result:** ✅ "Report submitted successfully" message

### Test 2: Check Report in Database

```sql
-- View recent reports
SELECT
  id,
  reporter_id,
  challenge_id,
  report_type,
  reason,
  status,
  created_at
FROM reports
ORDER BY created_at DESC
LIMIT 5;
```

### Test 3: Test Abuse Detection

Try this query to test the abuse detection function:

```sql
-- Replace 'your-user-id' with an actual user ID
SELECT * FROM check_report_abuse('your-user-id-here');
```

**Expected Output:**
```
isAbuse | reportCount24h | reportCount7d
false   | 0              | 0
```

### Test 4: Test Auto-Hide (Requires 5 Users)

To fully test the auto-hide feature, you need 5 different users to report the same challenge:

1. Create 5 test user accounts
2. Have each user report the same challenge
3. After the 5th report, check the challenge:

```sql
-- Check if challenge was auto-hidden
SELECT
  id,
  title,
  report_count,
  moderation_status
FROM challenges
WHERE id = 'challenge-id-here';
```

**Expected Output:**
- `report_count` should be 5
- `moderation_status` should be 'hidden'

### Test 5: Check Moderation Log

```sql
-- View recent moderation actions
SELECT
  id,
  challenge_id,
  action,
  reason,
  target_type,
  created_at
FROM moderation_log
ORDER BY created_at DESC
LIMIT 10;
```

**Expected Output:** Should show an 'auto_hide' action for challenges with 5+ reports

---

## Step 4: Additional Functions Available

### Get Report Statistics

```sql
-- For a challenge
SELECT * FROM get_report_stats(p_challenge_id := 'challenge-id-here');

-- For a review
SELECT * FROM get_report_stats(p_review_id := 'review-id-here');
```

### Reset Report Count (Admin Action)

```sql
-- Approve a challenge (reset reports and restore to active)
SELECT reset_report_count(
  'challenges',
  'challenge-id-here',
  'moderator-user-id',
  'Content reviewed and approved - legitimate challenge'
);
```

---

## Common Issues & Solutions

### Issue: "Function check_report_abuse does not exist"

**Solution:** The migration didn't run successfully. Try running it again.

### Issue: "Column challenge_id does not exist in moderation_log"

**Solution:** The schema update didn't apply. Run this manually:

```sql
ALTER TABLE moderation_log
ADD COLUMN IF NOT EXISTS challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE;

ALTER TABLE moderation_log
ADD COLUMN IF NOT EXISTS review_id UUID REFERENCES reviews(id) ON DELETE CASCADE;
```

### Issue: Reports not incrementing report_count

**Solution:** Check if the trigger exists:

```sql
SELECT * FROM pg_trigger WHERE tgname = 'trigger_auto_hide_on_reports';
```

If missing, rerun the migration.

### Issue: Auto-hide not working at 5 reports

**Solution:** Check the trigger function:

```sql
-- View the trigger function
\sf handle_report_submission
```

Make sure it's incrementing the count and checking for >= 5 reports.

---

## Production Checklist

Before deploying to production:

- [ ] Migration runs without errors
- [ ] All 4 functions exist
- [ ] Trigger is active on reports table
- [ ] Test report submission works
- [ ] Test abuse detection function
- [ ] Test auto-hide with 5 test reports (optional but recommended)
- [ ] Backup database before running migration

---

## Rollback (If Needed)

If something goes wrong, you can rollback:

```sql
-- Drop the new functions
DROP FUNCTION IF EXISTS check_report_abuse(UUID);
DROP FUNCTION IF EXISTS get_report_stats(UUID, UUID);
DROP FUNCTION IF EXISTS reset_report_count(TEXT, UUID, UUID, TEXT);

-- Drop and recreate trigger
DROP TRIGGER IF EXISTS trigger_auto_hide_on_reports ON reports;

-- Remove constraint
ALTER TABLE moderation_log DROP CONSTRAINT IF EXISTS moderation_log_target_check;
```

---

## Support

If you encounter any issues:

1. Check the Supabase logs for detailed error messages
2. Verify your database structure matches the expected schema
3. Ensure RLS policies are correctly configured
4. Check that the reports table has the required columns

---

## Summary

Your reporting system is now **fully functional** with:

✅ Report submission with abuse detection
✅ Auto-hide at 5 reports
✅ Moderation logging
✅ Admin helper functions
✅ Appeal system support

**Next Steps:**
- Test the system thoroughly
- Set up admin moderation UI to review reported content
- Configure email notifications for moderators (optional)
