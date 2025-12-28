-- Check existing constraints on reports table
SELECT 
    conname AS constraint_name,
    contype AS constraint_type,
    pg_get_constraintdef(oid) AS constraint_definition
FROM pg_constraint
WHERE conrelid = 'public.reports'::regclass
ORDER BY conname;

-- Check if attempt_id column exists
SELECT 
    column_name, 
    data_type, 
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
AND table_name = 'reports'
AND column_name IN ('challenge_id', 'review_id', 'attempt_id')
ORDER BY column_name;













