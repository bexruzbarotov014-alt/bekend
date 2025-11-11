// seed.js
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

dotenv.config();

const seedAdmin = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/alcohol_shop';
    
    if (!process.env.MONGO_URI) {
      console.warn('⚠️  MONGO_URI topilmadi. Standart MongoDB URI ishlatilmoqda.');
    }
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB ulandi');
    
    // Mavjud adminni tekshirish
    const existingAdmin = await Admin.findOne({ username: 'admin' });
    
    if (existingAdmin) {
      console.log('ℹ️  Admin allaqachon mavjud');
      await mongoose.disconnect();
      process.exit(0);
    }
    
    // Yangi admin yaratish
    const admin = new Admin({
      username: 'admin',
      password: 'admin123'  // Bu parolni keyinchalik o'zgartiring!
    });
    
    await admin.save();
    console.log('✅ Admin yaratildi: username=admin, password=admin123');
    console.log('⚠️  Eslatma: Production\'da parolni o\'zgartiring!');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('❌ Xatolik:', err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedAdmin();