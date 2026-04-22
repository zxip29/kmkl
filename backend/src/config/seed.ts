/**
 * Database Seed Script
 * Run this to create the default admin user
 * Usage: npx ts-node src/config/seed.ts
 */

import bcrypt from 'bcrypt';
import { pool } from './database';

async function seed() {
  console.log('Seeding database...');

  // Check if admin user exists
  const existing = await pool.query(
    'SELECT id FROM users WHERE username = $1',
    ['admin']
  );

  if (existing.rows.length > 0) {
    console.log('Admin user already exists');
  } else {
    // Create admin user with password: admin123
    const password = 'admin123';
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    await pool.query(
      'INSERT INTO users (username, password_hash, role) VALUES ($1, $2, $3)',
      ['admin', passwordHash, 'admin']
    );

    console.log('✓ Created admin user');
    console.log('  Username: admin');
    console.log('  Password: admin123');
  }

  await pool.end();
  console.log('Seeding completed!');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
