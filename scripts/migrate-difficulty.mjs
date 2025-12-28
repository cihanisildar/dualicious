#!/usr/bin/env node

/**
 * Migration script to update difficulty from enum to 1-10 scale
 * Run this after applying the database schema changes
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Mapping from old difficulty enum to new 1-10 scale
const difficultyMapping: Record<string, number> = {
  'Beginner': 2,
  'Intermediate': 4,
  'Advanced': 6,
  'Expert': 8,
  'Legendary': 10,
};

async function migrateDifficulties() {
  console.log('Starting difficulty migration...');

  try {
    // Fetch all challenges that need migration
    const { data: challenges, error: fetchError } = await supabase
      .from('challenges')
      .select('id, difficulty, difficulty_scale')
      .is('difficulty_scale', null); // Only get records that haven't been migrated

    if (fetchError) {
      throw fetchError;
    }

    if (!challenges || challenges.length === 0) {
      console.log('No challenges need migration');
      return;
    }

    console.log(`Found ${challenges.length} challenges to migrate`);

    let migrated = 0;
    let errors = 0;

    // Process challenges in batches
    const batchSize = 10;
    for (let i = 0; i < challenges.length; i += batchSize) {
      const batch = challenges.slice(i, i + batchSize);
      
      const updates = batch.map(challenge => {
        const newDifficulty = difficultyMapping[challenge.difficulty] || 5; // Default to 5 if unknown
        
        return {
          id: challenge.id,
          difficulty_scale: newDifficulty,
        };
      });

      // Update batch
      const { error: updateError } = await supabase
        .from('challenges')
        .upsert(updates);

      if (updateError) {
        console.error(`Error updating batch ${i}-${i + batchSize}:`, updateError);
        errors += batch.length;
      } else {
        migrated += batch.length;
        console.log(`Migrated batch ${i}-${i + batchSize} (${migrated}/${challenges.length})`);
      }
    }

    console.log(`\nMigration completed:`);
    console.log(`- Successfully migrated: ${migrated}`);
    console.log(`- Errors: ${errors}`);
    console.log(`- Total processed: ${migrated + errors}`);

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run migration
migrateDifficulties()
  .then(() => {
    console.log('Migration script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Migration script failed:', error);
    process.exit(1);
  });
