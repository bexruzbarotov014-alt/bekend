// test-jwt.js
// JWT_SECRET ishlashini tekshirish scripti

const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

dotenv.config();

console.log('🔍 JWT_SECRET tekshiruvi...\n');

// JWT_SECRET ni olish
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('❌ JWT_SECRET topilmadi!');
  console.error('❌ .env faylida JWT_SECRET ni belgilang.');
  process.exit(1);
}

console.log('✅ JWT_SECRET topildi');
console.log(`   Uzunlik: ${jwtSecret.length} belgi`);
console.log(`   Birinchi 10 belgi: ${jwtSecret.substring(0, 10)}...`);

// Default qiymatlarni tekshirish
const defaultSecrets = [
  'your_secret_key_here',
  'your_super_secret_jwt_key_change_this_in_production',
  'change_this_secret_key'
];

if (defaultSecrets.includes(jwtSecret)) {
  console.warn('\n⚠️  JWT_SECRET default qiymatda!');
  console.warn('⚠️  Production\'da xavfsiz secret key ishlating!');
} else {
  console.log('\n✅ JWT_SECRET default qiymatda emas');
}

// Test token yaratish
console.log('\n🔐 Test token yaratish...');

const testPayload = {
  id: 'test123',
  username: 'testuser',
  role: 'admin'
};

try {
  const token = jwt.sign(testPayload, jwtSecret, { expiresIn: '7d' });
  console.log('✅ Token muvaffaqiyatli yaratildi');
  console.log(`   Token uzunligi: ${token.length} belgi`);
  console.log(`   Token (birinchi 50 belgi): ${token.substring(0, 50)}...`);
  
  // Token tekshirish
  console.log('\n🔍 Token tekshirish...');
  const decoded = jwt.verify(token, jwtSecret);
  console.log('✅ Token to\'g\'ri tekshirildi');
  console.log('   Decoded payload:');
  console.log(`   - id: ${decoded.id}`);
  console.log(`   - username: ${decoded.username}`);
  console.log(`   - role: ${decoded.role}`);
  console.log(`   - exp: ${new Date(decoded.exp * 1000).toLocaleString()}`);
  
  // Noto'g'ri secret bilan tekshirish
  console.log('\n🔍 Noto\'g\'ri secret bilan tekshirish...');
  try {
    jwt.verify(token, 'wrong_secret');
    console.error('❌ Xatolik: Token noto\'g\'ri secret bilan ham tekshirildi!');
  } catch (err) {
    console.log('✅ Token noto\'g\'ri secret bilan tekshirilmaydi (to\'g\'ri)');
  }
  
  console.log('\n✅ Barcha testlar muvaffaqiyatli o\'tdi!');
  console.log('✅ JWT_SECRET to\'g\'ri ishlayapti!');
  
} catch (err) {
  console.error('❌ Xatolik:', err.message);
  process.exit(1);
}

