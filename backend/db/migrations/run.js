import fs from 'fs';
import path from 'path';
import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const client = new pg.Client({
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  host: process.env.DATABASE_HOST,
  port: process.env.DATABASE_PORT,
  database: process.env.DATABASE_NAME,
});

async function runMigrations() {
  try {
    await client.connect();
    console.log('✅ Connected to database');

    const files = ['001_init.sql', '002_indexes.sql', '003_triggers.sql'];

    for (const file of files) {
      const filePath = path.join(process.cwd(), 'db/migrations', file);
      const sql = fs.readFileSync(filePath, 'utf-8');
      
      await client.query(sql);
      console.log(`✅ Migration: ${file}`);
    }

    console.log('\n✅ All migrations completed');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();
