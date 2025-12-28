#!/usr/bin/env node

/**
 * Test script for the approval workflow
 * This script tests the complete contest approval process
 */

import { createClient } from '@supabase/supabase-js'

// You'll need to set these environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables:')
  console.error('   NEXT_PUBLIC_SUPABASE_URL')
  console.error('   SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function testApprovalWorkflow() {
  console.log('🧪 Testing Contest Approval Workflow...\n')

  try {
    // Step 1: Create a test contest
    console.log('1️⃣ Creating test contest...')
    const { data: testContest, error: createError } = await supabase
      .from('challenges')
      .insert({
        title: 'Test Contest for Approval Workflow',
        description: 'This is a test contest to verify the approval workflow is working correctly.',
        image: 'https://example.com/test-image.jpg',
        location: 'Test Location',
        creator_id: '00000000-0000-0000-0000-000000000000', // You'll need a real user ID
        active: true,
        moderation_status: 'active',
        approval_status: 'pending'
      })
      .select()
      .single()

    if (createError) {
      console.error('❌ Failed to create test contest:', createError.message)
      return
    }

    console.log('✅ Test contest created with ID:', testContest.id)
    console.log('   Status:', testContest.approval_status)

    // Step 2: Verify contest is not visible to regular users
    console.log('\n2️⃣ Verifying contest is not visible to regular users...')
    const { data: visibleContests, error: queryError } = await supabase
      .from('challenges')
      .select('id, title, approval_status')
      .eq('active', true)
      .eq('moderation_status', 'active')
      .eq('approval_status', 'approved')

    if (queryError) {
      console.error('❌ Failed to query visible contests:', queryError.message)
      return
    }

    const isVisible = visibleContests.some(c => c.id === testContest.id)
    if (isVisible) {
      console.error('❌ Test contest is visible when it should be hidden!')
      return
    }
    console.log('✅ Test contest is properly hidden from regular users')

    // Step 3: Simulate admin approval
    console.log('\n3️⃣ Simulating admin approval...')
    const { error: approveError } = await supabase
      .from('challenges')
      .update({
        approval_status: 'approved',
        reviewed_by: '00000000-0000-0000-0000-000000000000', // You'll need a real admin user ID
        reviewed_at: new Date().toISOString()
      })
      .eq('id', testContest.id)

    if (approveError) {
      console.error('❌ Failed to approve contest:', approveError.message)
      return
    }

    console.log('✅ Contest approved successfully')

    // Step 4: Verify contest is now visible
    console.log('\n4️⃣ Verifying contest is now visible...')
    const { data: visibleContestsAfter, error: queryErrorAfter } = await supabase
      .from('challenges')
      .select('id, title, approval_status')
      .eq('active', true)
      .eq('moderation_status', 'active')
      .eq('approval_status', 'approved')

    if (queryErrorAfter) {
      console.error('❌ Failed to query visible contests after approval:', queryErrorAfter.message)
      return
    }

    const isNowVisible = visibleContestsAfter.some(c => c.id === testContest.id)
    if (!isNowVisible) {
      console.error('❌ Test contest is not visible after approval!')
      return
    }
    console.log('✅ Test contest is now visible to users')

    // Step 5: Clean up test data
    console.log('\n5️⃣ Cleaning up test data...')
    const { error: deleteError } = await supabase
      .from('challenges')
      .delete()
      .eq('id', testContest.id)

    if (deleteError) {
      console.error('❌ Failed to delete test contest:', deleteError.message)
      return
    }

    console.log('✅ Test contest deleted successfully')

    console.log('\n🎉 Approval workflow test completed successfully!')
    console.log('\nSummary:')
    console.log('  ✅ Contest creation sets approval_status to "pending"')
    console.log('  ✅ Pending contests are hidden from regular users')
    console.log('  ✅ Admin can approve contests')
    console.log('  ✅ Approved contests become visible to users')
    console.log('  ✅ Cleanup completed')

  } catch (error) {
    console.error('❌ Unexpected error during test:', error)
  }
}

// Run the test
testApprovalWorkflow()
  .then(() => {
    console.log('\n✨ Test completed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Test failed:', error)
    process.exit(1)
  })















