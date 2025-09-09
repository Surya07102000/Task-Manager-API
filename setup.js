#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Task Manager API v2.0 with GraphQL and TypeORM...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envExamplePath = path.join(__dirname, 'env.example');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    console.log('📝 Creating .env file from template...');
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ .env file created. Please update the database credentials.\n');
  } else {
    console.log('⚠️  No .env file found. Please create one with your database credentials.\n');
  }
}

// Install dependencies
console.log('📦 Installing dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies installed successfully.\n');
} catch (error) {
  console.error('❌ Failed to install dependencies:', error.message);
  process.exit(1);
}

// Check if PostgreSQL is running
console.log('🔍 Checking PostgreSQL connection...');
try {
  execSync('pg_isready', { stdio: 'pipe' });
  console.log('✅ PostgreSQL is running.\n');
} catch (error) {
  console.log('⚠️  PostgreSQL might not be running. Please ensure PostgreSQL is installed and running.\n');
}

// Create database if it doesn't exist
console.log('🗄️  Setting up database...');
try {
  const { execSync } = require('child_process');
  
  // Read database name from .env
  const envContent = fs.readFileSync(envPath, 'utf8');
  const dbNameMatch = envContent.match(/DB_NAME=(.+)/);
  const dbName = dbNameMatch ? dbNameMatch[1].trim() : 'task_manager';
  
  // Try to create database
  try {
    execSync(`createdb ${dbName}`, { stdio: 'pipe' });
    console.log(`✅ Database '${dbName}' created successfully.\n`);
  } catch (createError) {
    if (createError.message.includes('already exists')) {
      console.log(`✅ Database '${dbName}' already exists.\n`);
    } else {
      console.log(`⚠️  Could not create database '${dbName}'. Please create it manually.\n`);
    }
  }
} catch (error) {
  console.log('⚠️  Could not read .env file or create database.\n');
}

console.log('🎉 Setup complete! Next steps:');
console.log('1. Update your .env file with correct database credentials');
console.log('2. Run: npm run migration:run');
console.log('3. Run: npm run dev');
console.log('4. Visit: http://localhost:4000/graphql');
console.log('\n📚 Check src/graphql/examples.md for GraphQL query examples');
console.log('🔧 Check README.md for complete documentation');
