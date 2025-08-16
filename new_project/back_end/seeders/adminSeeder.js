import mongoose from 'mongoose';
import Admin from '../models/Admin.js'; 
import bcrypt from 'bcryptjs';

const MONGO_URI = 'mongodb://localhost:27017/constructify';

(async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Database connected');

    const exists = await Admin.findOne({ email: 'admin@example.com' });
    if (exists) {
      console.log('Admin already exists');
      return;
    }

    const hashedPassword = await bcrypt.hash('abcd1234', 10);
    await Admin.create({
      name: 'Super Admin',
      email: 'admin@example.com',
      phone: '1234567890',
      password: hashedPassword,
    });

    console.log('Admin created successfully');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
})();