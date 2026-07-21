#!/usr/bin/env node

/**
 * Migrate collections from legacy sum-rush-47b90 to word-rush-b1a7d.
 *
 * Usage:
 *   node scripts/migrate-collections.js
 *
 * Requires two service account key files:
 *   - serviceAccountKey-legacy.json (sum-rush-47b90)
 *   - serviceAccountKey-current.json (word-rush-b1a7d)
 */

import admin from 'firebase-admin';
import { cert } from 'firebase-admin/app';
import { readFileSync } from 'fs';
import { getFirestore } from 'firebase-admin/firestore';

const COLLECTIONS = [
  'word-rush-friend-rivals',
  'word-rush-leaderboard',
  'word-rush-users'
];

async function migrate() {
  try {
    // Initialize legacy project
    const legacyServiceAccount = JSON.parse(readFileSync('serviceAccountKey-legacy.json', 'utf8'));
    const legacyApp = admin.initializeApp(
      { credential: cert(legacyServiceAccount) },
      'legacy'
    );
    const legacyDb = getFirestore(legacyApp);
    console.log('✓ Connected to legacy project (sum-rush-47b90)');

    // Initialize current project
    const currentServiceAccount = JSON.parse(readFileSync('serviceAccountKey-current.json', 'utf8'));
    const currentApp = admin.initializeApp(
      { credential: cert(currentServiceAccount) },
      'current'
    );
    const currentDb = getFirestore(currentApp);
    console.log('✓ Connected to current project (word-rush-b1a7d)');

    for (const collectionName of COLLECTIONS) {
      await migrateCollection(legacyDb, currentDb, collectionName);
    }

    console.log('\n✅ Migration complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

async function migrateCollection(legacyDb, currentDb, collectionName) {
  try {
    console.log(`\nMigrating ${collectionName}...`);

    // Read from legacy collection
    const legacySnapshot = await legacyDb.collection(collectionName).get();
    console.log(`  Found ${legacySnapshot.size} documents in legacy collection`);

    if (legacySnapshot.empty) {
      console.log(`  ✓ Collection is empty, skipping`);
      return;
    }

    // Write to current collection
    const batch = currentDb.batch();
    let docCount = 0;

    for (const doc of legacySnapshot.docs) {
      const docRef = currentDb.collection(collectionName).doc(doc.id);
      batch.set(docRef, doc.data(), { merge: true });
      docCount++;
    }

    await batch.commit();
    console.log(`  ✓ Migrated ${docCount} documents`);
  } catch (error) {
    console.error(`  ✗ Error migrating ${collectionName}:`, error.message);
    throw error;
  }
}

migrate();
