// check-jwt-secret.js
// JWT_SECRET ni tekshirish va ko'rsatish

const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

dotenv.config();

console.log('🔍 JWT_SECRET tekshiruvi...\n');

// JWT_SECRET ni olish
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  console.error('❌ JWT_SECRET topilmadi!');
  process.exit(1);
}

console.log('✅ JWT_SECRET topildi');
console.log(`   Uzunlik: ${jwtSecret.length} belgi`);
console.log(`   To'liq key: ${jwtSecret}`);

// Berilgan key
const providedKey = 'QRvocSO0vl_EzwGGuyHhddrpiw4hi_SP2aIMNhZCr08vEqdT-Bocldqggyt_aMFO';
console.log(`\n📝 Berilgan key: ${providedKey}`);
console.log(`   Berilgan key uzunligi: ${providedKey.length} belgi`);

// Solishtirish
if (jwtSecret === providedKey) {
  console.log('\n✅ JWT_SECRET to\'g\'ri yuklab olingan!');
  console.log('✅ Key\'lar mos keladi!');
} else {
  console.log('\n❌ JWT_SECRET mos kelmaydi!');
  console.log('❌ .env faylida key ni yangilang!');
  console.log('\n🔧 .env faylida quyidagini qo\'ying:');
  console.log(`JWT_SECRET=${providedKey}`);
  process.exit(1);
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
  
  // Token tekshirish
  console.log('\n🔍 Token tekshirish...');
  const decoded = jwt.verify(token, jwtSecret);
  console.log('✅ Token to\'g\'ri tekshirildi');
  console.log('   Decoded payload:');
  console.log(`   - id: ${decoded.id}`);
  console.log(`   - username: ${decoded.username}`);
  console.log(`   - role: ${decoded.role}`);
  
  console.log('\n✅ Barcha testlar muvaffaqiyatli!');
  console.log('✅ JWT_SECRET to\'g\'ri ishlayapti!');
  
} catch (err) {
  console.error('❌ Xatolik:', err.message);
  process.exit(1);
}

