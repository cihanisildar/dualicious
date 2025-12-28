# Database Security Setup Guide

Follow these steps to secure your admin dashboard at the database level.

## 📋 Prerequisites

- Access to your Supabase dashboard
- SQL Editor access
- Admin privileges on your database

## 🚀 Setup Steps (Choose Your Path)

### 🟢 RECOMMENDED: Safe Setup (Works Every Time)

This approach checks if tables exist before applying policies.

#### Step 1: Create Security Tables (3 minutes)

1. Open Supabase Dashboard
2. Navigate to **SQL Editor**
3. Open `01-create-security-tables.sql`
4. Click **Run**

**What this does:**
- Creates `moderation_log` table
- Creates `role_permissions` table with default permissions
- Creates `audit_log` table for compliance
- Creates `business_verification_requests` table
- Creates helper functions (`is_admin()`, `is_admin_or_moderator()`, etc.)
- Sets up audit triggers

#### Step 2: Create Reporting Tables (2 minutes) - OPTIONAL

If your app uses reports and appeals:

1. Still in **SQL Editor**
2. Open `01b-create-reporting-tables.sql`
3. Click **Run**

**What this does:**
- Creates `reports` table
- Creates `appeals` table
- Sets up auto-update triggers

#### Step 3: Apply RLS Policies (2 minutes)

1. Still in **SQL Editor**
2. Open `02-apply-rls-policies-safe.sql` ← **Use the SAFE version**
3. Click **Run**

**What this does:**
- Enables Row Level Security (RLS) on all tables
- Creates security policies for:
  - users
  - moderation_log
  - role_permissions
  - reports
  - appeals
  - challenges
  - business_verification_requests
  - audit_log
  - reviews

**Expected output:**
```
✅ Applied RLS policies to: users
✅ Applied RLS policies to: moderation_log
✅ Applied RLS policies to: role_permissions
⚠️  Skipped: reports table does not exist
⚠️  Skipped: appeals table does not exist
✅ Applied RLS policies to: challenges
✅ Applied RLS policies to: business_verification_requests
✅ Applied RLS policies to: audit_log
✅ Applied RLS policies to: reviews

========================================
✅ RLS POLICIES APPLIED SUCCESSFULLY!
========================================

Tables with RLS enabled: 6-9
Total policies created: 25-35+

Your admin dashboard is now fully secured! 🔒
```

**Note:** It's OK if some tables are skipped! The script only applies policies to tables that exist.

### Step 3: Verify Setup (2 minutes)

Run this query in SQL Editor to verify:

```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check policies exist
SELECT tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

**You should see:**
- `rowsecurity = true` for all major tables
- Multiple policies for each table

## ✅ Verification Checklist

After running both scripts:

- [ ] `moderation_log` table exists
- [ ] `audit_log` table exists
- [ ] `role_permissions` table exists with data
- [ ] `business_verification_requests` table exists
- [ ] RLS is enabled on all tables
- [ ] Multiple policies exist per table
- [ ] Helper functions work: `SELECT is_admin();`
- [ ] No SQL errors in output

## 🔍 Testing

Test that RLS is working:

```sql
-- Test 1: Regular user can't see admin data
-- (Run as non-admin user via app)
SELECT * FROM moderation_log; -- Should return nothing or error

-- Test 2: Admin can see everything
-- (Run as admin user via app)
SELECT * FROM moderation_log; -- Should work

-- Test 3: Users can only see their own data
SELECT * FROM users WHERE id != auth.uid(); -- Should fail for regular users
```

## 🛠️ Troubleshooting

### Error: "relation does not exist"
**Solution:** Run `01-create-security-tables.sql` first

### Error: "policy already exists"
**Solution:** The scripts use `DROP POLICY IF EXISTS` - just re-run

### Error: "permission denied"
**Solution:** Make sure you're running as database owner/admin

### No data showing after RLS
**Solution:** This is expected! RLS is working. Users can only see their authorized data.

## 📝 What Each File Does

### 01-create-security-tables.sql
Creates the foundation tables and functions needed for security.

### 02-apply-rls-policies.sql
Applies Row Level Security policies to protect data at database level.

### admin-security-policies.sql (old - don't use)
This was the original combined script. Use the numbered scripts instead.

## 🔄 Re-running Scripts

You can safely re-run both scripts multiple times:
- Tables use `CREATE TABLE IF NOT EXISTS`
- Policies use `DROP POLICY IF EXISTS` before creating
- Permissions use `ON CONFLICT DO NOTHING`

## 📚 Further Reading

- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- See `docs/ADMIN_SECURITY.md` for full security documentation

## 🆘 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify prerequisites are met
3. Check Supabase logs for detailed errors
4. Review `docs/ADMIN_SECURITY.md` for comprehensive guide

---

**Next Steps After Setup:**
1. Configure session timeout in Supabase Auth settings
2. Test admin login and access
3. Review audit logs regularly
4. Set up monitoring (see `docs/ADMIN_SECURITY.md`)
