import 'dotenv/config';
import { seedDatabaseViaApi } from '../api/seed.api';

async function main() {
  console.log('🌱 Triggering API Seed runner for user: K4 (Wii Theme)...');
  try {
    const res = await seedDatabaseViaApi();
    console.log('✅ Success:', res.message);
    console.log('👤 User inserted:', res.user);
    console.log('📊 Entities seeded:', res.counts);
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
}

main();
