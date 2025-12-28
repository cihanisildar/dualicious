import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import dotenv from 'dotenv'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Load environment variables from .env.local
dotenv.config({ path: join(__dirname, '..', '.env.local') })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials!')
  console.error('Make sure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in .env.local')
  process.exit(1)
}

console.log('🔄 Connecting to Supabase...')

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Read migration file
const migrationPath = join(__dirname, 'supabase-migration.sql')
const migrationSQL = readFileSync(migrationPath, 'utf-8')

console.log('📄 Running migration...')
console.log('⚠️  Note: This script will execute the SQL via Supabase REST API')
console.log('⚠️  For complex migrations with triggers/functions, use Supabase SQL Editor instead')
console.log('')

// Split by semicolons and filter out empty statements
const statements = migrationSQL
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0 && !s.startsWith('--'))

console.log(`📝 Found ${statements.length} SQL statements`)
console.log('')
console.log('=' .repeat(60))
console.log('IMPORTANT: This script cannot run the full migration!')
console.log('=' .repeat(60))
console.log('')
console.log('The migration includes:')
console.log('  ✓ Table creation')
console.log('  ✓ Row Level Security (RLS) policies')
console.log('  ✓ Database triggers')
console.log('  ✓ Functions')
console.log('  ✓ Storage buckets')
console.log('')
console.log('These features require running SQL directly in Supabase.')
console.log('')
console.log('Please follow these steps instead:')
console.log('')
console.log('1. Go to: https://app.supabase.com/project/_/sql/new')
console.log('2. Copy the contents of: supabase-migration.sql')
console.log('3. Paste into the SQL Editor')
console.log('4. Click "Run"')
console.log('')
console.log('=' .repeat(60))
console.log('')

// Open the SQL file location
console.log('Migration file location:')
console.log(migrationPath)
console.log('')

