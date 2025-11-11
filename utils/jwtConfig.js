// utils/jwtConfig.js
// JWT_SECRET sozlamalarini markazlashtirilgan boshqarish

/**
 * JWT_SECRET ni olish va tekshirish
 * @returns {string} JWT_SECRET
 * @throws {Error} Agar JWT_SECRET topilmasa yoki default qiymatda bo'lsa (production'da)
 */
const getJWTSecret = () => {
  const jwtSecret = process.env.JWT_SECRET;
  
  // JWT_SECRET mavjudligini tekshirish
  if (!jwtSecret) {
    const error = new Error('JWT_SECRET topilmadi! .env faylida JWT_SECRET ni belgilang.');
    error.code = 'JWT_SECRET_MISSING';
    throw error;
  }
  
  // Default qiymatlarni tekshirish
  const defaultSecrets = [
    'your_secret_key_here',
    'your_super_secret_jwt_key_change_this_in_production',
    'change_this_secret_key'
  ];
  
  if (defaultSecrets.includes(jwtSecret)) {
    if (process.env.NODE_ENV === 'production') {
      const error = new Error('Production\'da default JWT_SECRET ishlatilmaydi! Xavfsiz secret key belgilang.');
      error.code = 'JWT_SECRET_DEFAULT';
      throw error;
    } else {
      console.warn('⚠️  JWT_SECRET default qiymatda! Production\'da xavfsiz secret key ishlating!');
    }
  }
  
  return jwtSecret;
};

/**
 * JWT_SECRET ni tekshirish (xatolik bermasdan)
 * @returns {boolean} JWT_SECRET to'g'ri yoki yo'q
 */
const validateJWTSecret = () => {
  try {
    getJWTSecret();
    return true;
  } catch (error) {
    return false;
  }
};

module.exports = {
  getJWTSecret,
  validateJWTSecret
};

