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

// Migration files to run
const migrationFiles = [
  'scripts/supabase-migration.sql',
  'supabase-rbac-migration.sql',
  'supabase-reporting-migration.sql'
]

console.log('📄 Running migrations...')
console.log('⚠️  Note: This script will execute the SQL via Supabase REST API')
console.log('⚠️  For complex migrations with triggers/functions, use Supabase SQL Editor instead')
console.log('')

for (const migrationFile of migrationFiles) {
  const migrationPath = join(__dirname, '..', migrationFile)
  
  try {
    console.log(`📝 Reading ${migrationFile}...`)
    const migrationSQL = readFileSync(migrationPath, 'utf-8')
    
    // Split by semicolons and filter out empty statements
    const statements = migrationSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'))
    
    console.log(`📝 Found ${statements.length} SQL statements in ${migrationFile}`)
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (statement.trim()) {
        try {
          console.log(`  Executing statement ${i + 1}/${statements.length}...`)
          const { error } = await supabase.rpc('exec_sql', { sql: statement })
          
          if (error) {
            console.error(`  ❌ Error in statement ${i + 1}:`, error.message)
            // Continue with other statements
          } else {
            console.log(`  ✅ Statement ${i + 1} executed successfully`)
          }
        } catch (err) {
          console.error(`  ❌ Error executing statement ${i + 1}:`, err.message)
        }
      }
    }
    
    console.log(`✅ Completed ${migrationFile}`)
    console.log('')
    
  } catch (error) {
    console.error(`❌ Error reading ${migrationFile}:`, error.message)
  }
}

console.log('🎉 Migration process completed!')
console.log('')
console.log('Note: If you encounter errors with complex SQL (triggers, functions),')
console.log('please run those statements directly in the Supabase SQL Editor.')
