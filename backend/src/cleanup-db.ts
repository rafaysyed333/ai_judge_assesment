import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, '..', 'ai-judge.db');

console.log('🧹 Cleaning up database...');
console.log('');

if (!existsSync(dbPath)) {
  console.log('❌ No database file found at:', dbPath);
  console.log('ℹ️  Run the server first to create the database');
  process.exit(1);
}

try {
  const db = new Database(dbPath);

  // Disable foreign keys temporarily for deletion
  db.pragma('foreign_keys = OFF');

  console.log('📊 Current data counts:');
  const tables = ['evaluations', 'judge_assignments', 'judges', 'answers', 'questions', 'submissions'];

  for (const table of tables) {
    const result = db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get() as { count: number };
    console.log(`   ${table}: ${result.count} records`);
  }

  console.log('');
  console.log('🗑️  Deleting all data...');

  // Delete in order to respect foreign key constraints
  db.prepare('DELETE FROM evaluations').run();
  db.prepare('DELETE FROM judge_assignments').run();
  db.prepare('DELETE FROM judges').run();
  db.prepare('DELETE FROM answers').run();
  db.prepare('DELETE FROM questions').run();
  db.prepare('DELETE FROM submissions').run();

  // Re-enable foreign keys
  db.pragma('foreign_keys = ON');

  // Vacuum to reclaim space
  db.prepare('VACUUM').run();

  console.log('✅ All data deleted successfully');
  console.log('');
  console.log('📊 Final data counts (should all be 0):');

  for (const table of tables) {
    const result = db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get() as { count: number };
    console.log(`   ${table}: ${result.count} records`);
  }

  db.close();

  console.log('');
  console.log('✨ Database cleaned up successfully! 🎉');
  console.log('ℹ️  All tables are preserved, only data was removed');

} catch (error) {
  console.error('');
  console.error('❌ Error cleaning database:', error);
  console.error('');
  console.error('💡 Make sure to stop the backend server first:');
  console.error('   Press Ctrl+C in the terminal running "npm run dev"');
  console.error('   Then run: npm run cleanup');
  process.exit(1);
}
