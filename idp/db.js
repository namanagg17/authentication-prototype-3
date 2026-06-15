import pg from 'pg';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { Client, Pool } = pg;

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || process.env.USER || 'namanaggarwal',
  password: process.env.DB_PASSWORD || '',
};

const DB_NAME = 'prototype3_db';

export async function initializeDatabase() {
  console.log('Connecting to PostgreSQL to check database...');
  
  // 1. Connect to default 'postgres' database first to create the target DB if it doesn't exist
  const client = new Client({
    ...dbConfig,
    database: 'postgres',
  });

  try {
    await client.connect();
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [DB_NAME]);
    
    if (res.rowCount === 0) {
      console.log(`Database "${DB_NAME}" does not exist. Creating it...`);
      await client.query(`CREATE DATABASE ${DB_NAME}`);
      console.log(`Database "${DB_NAME}" created successfully.`);
    } else {
      console.log(`Database "${DB_NAME}" already exists.`);
    }
  } catch (err) {
    console.error('Error checking/creating database:', err);
    throw err;
  } finally {
    await client.end();
  }

  // 2. Connect to the target 'prototype3_db' and initialize tables
  const pool = new Pool({
    ...dbConfig,
    database: DB_NAME,
  });

  try {
    console.log('Initializing tables...');
    
    // Create users table for ABAC
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        subscription VARCHAR(50) NOT NULL,
        country VARCHAR(10) NOT NULL,
        account_status VARCHAR(50) NOT NULL,
        department VARCHAR(100) NOT NULL
      )
    `);

    // Create sessions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        refresh_token VARCHAR(512) NOT NULL,
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL
      )
    `);

    console.log('Tables initialized successfully.');

    // Seed default users if they don't exist
    const userCheck = await pool.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count) === 0) {
      console.log('Seeding default ABAC users...');
      
      const salt = await bcrypt.genSalt(10);
      const defaultPasswordHash = await bcrypt.hash('password123', salt);

      // Seed User 1: Premium + India + Active (Engineering)
      await pool.query(
        'INSERT INTO users (email, password_hash, subscription, country, account_status, department) VALUES ($1, $2, $3, $4, $5, $6)',
        ['premium_india@email.com', defaultPasswordHash, 'premium', 'IN', 'active', 'engineering']
      );

      // Seed User 2: Free + India + Active (Engineering)
      await pool.query(
        'INSERT INTO users (email, password_hash, subscription, country, account_status, department) VALUES ($1, $2, $3, $4, $5, $6)',
        ['free_india@email.com', defaultPasswordHash, 'free', 'IN', 'active', 'engineering']
      );

      // Seed User 3: Premium + India + Suspended (Sales)
      await pool.query(
        'INSERT INTO users (email, password_hash, subscription, country, account_status, department) VALUES ($1, $2, $3, $4, $5, $6)',
        ['premium_suspended@email.com', defaultPasswordHash, 'premium', 'IN', 'suspended', 'sales']
      );

      // Seed User 4: Premium + US + Active (Marketing)
      await pool.query(
        'INSERT INTO users (email, password_hash, subscription, country, account_status, department) VALUES ($1, $2, $3, $4, $5, $6)',
        ['premium_us@email.com', defaultPasswordHash, 'premium', 'US', 'active', 'marketing']
      );

      console.log('Default ABAC users seeded:');
      console.log(' - premium_india@email.com / password123 (premium, IN, active, engineering)');
      console.log(' - free_india@email.com / password123 (free, IN, active, engineering)');
      console.log(' - premium_suspended@email.com / password123 (premium, IN, suspended, sales)');
      console.log(' - premium_us@email.com / password123 (premium, US, active, marketing)');
    }
  } catch (err) {
    console.error('Error during table initialization/seeding:', err);
    throw err;
  }

  return pool;
}
