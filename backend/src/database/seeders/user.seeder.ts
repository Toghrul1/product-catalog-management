import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../../modules/auth/user.model.js';
import { connectDatabase } from '../../config/database.js';
import { config } from '../../config/index.js';

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDatabase(config.db.uri);
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@syntecxhub.com' });
    if (existingAdmin) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    await User.create({
      name: 'System Administrator',
      email: 'admin@syntecxhub.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true
    });

    console.log('✅ Admin user seeded successfully!');
    console.log('Email: admin@syntecxhub.com');
    console.log('Password: admin123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedAdmin();
