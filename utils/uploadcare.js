// utils/uploadcare.js
const fs = require('fs');
const path = require('path');
const https = require('https');
const FormData = require('form-data');

// Uploadcare konfiguratsiya
const publicKey = process.env.UPLOADCARE_PUBLIC_KEY;
const secretKey = process.env.UPLOADCARE_SECRET_KEY;

if (!publicKey) {
  console.warn('⚠️  Uploadcare sozlamalari topilmadi. Rasmlar yuklanmaydi.');
  console.warn('⚠️  .env faylida UPLOADCARE_PUBLIC_KEY ni belgilang.');
}

// Rasmni Uploadcare ga yuklash (REST API orqali)
const uploadToUploadcare = async (filePath, folder = 'alcohol_shop') => {
  // Uploadcare sozlanmagan bo'lsa, xatolik berish
  if (!publicKey) {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    throw new Error('Uploadcare sozlanmagan. .env faylida UPLOADCARE_PUBLIC_KEY ni belgilang.');
  }
  
  // Fayl mavjudligini tekshirish
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fayl topilmadi: ${filePath}`);
  }
  
  try {
    const fileName = path.basename(filePath);
    const fileStats = fs.statSync(filePath);
    const fileExt = path.extname(fileName).toLowerCase();
    
    // Content-type ni fayl kengaytmasi bo'yicha aniqlash
    const contentTypeMap = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.webp': 'image/webp',
      '.gif': 'image/gif'
    };
    const contentType = contentTypeMap[fileExt] || 'image/jpeg';
    
    console.log(`Uploadcare ga yuklanmoqda: ${fileName} (${fileStats.size} bytes, ${contentType})`);
    
    // FormData yaratish
    const form = new FormData();
    const fileStream = fs.createReadStream(filePath);
    form.append('UPLOADCARE_PUB_KEY', publicKey);
    form.append('UPLOADCARE_STORE', '1'); // '1' - doimiy saqlash
    form.append('file', fileStream, {
      filename: fileName,
      contentType: contentType
    });
    
    // Uploadcare REST API orqali yuklash
    return new Promise((resolve, reject) => {
      const options = {
        hostname: 'upload.uploadcare.com',
        path: '/base/',
        method: 'POST',
        headers: form.getHeaders()
      };
      
      const req = https.request(options, (res) => {
        let responseData = '';
        
        res.on('data', (chunk) => {
          responseData += chunk;
        });
        
        res.on('end', () => {
          // Lokal faylni o'chirish
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
          
          if (res.statusCode === 200 || res.statusCode === 201) {
            try {
              // Uploadcare javobi: file UUID (faqat UUID, boshqa format yo'q)
              let fileId = responseData.trim();
              
              // UUID formatini tekshirish (uploadcare UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)
              // Lekin ba'zida boshqa formatlar ham bo'lishi mumkin
              if (!fileId || fileId.length === 0) {
                throw new Error('Uploadcare javobi bo\'sh');
              }
              
              // CDN URL yaratish - Uploadcare CDN format
              // Format: https://ucarecdn.com/{uuid}/ (oxirida / bor)
              // Bu format rasmni to'g'ri ko'rsatish uchun kerak
              // Agar format qo'shish kerak bo'lsa: https://ucarecdn.com/{uuid}/-/format/auto/
              let cdnUrl = `https://ucarecdn.com/${fileId}/`;
              
              // UUID formatini tekshirish va tozalash
              // Uploadcare UUID format: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
              // Lekin ba'zida boshqa formatlar ham bo'lishi mumkin
              fileId = fileId.replace(/\s+/g, ''); // Bo'sh joylarni olib tashlash
              
              // URL ni qayta yaratish
              cdnUrl = `https://ucarecdn.com/${fileId}/`;
              
              console.log(`✅ Rasm muvaffaqiyatli yuklandi`);
              console.log(`   File ID: ${fileId}`);
              console.log(`   File ID uzunligi: ${fileId.length}`);
              console.log(`   CDN URL: ${cdnUrl}`);
              
              resolve({
                url: cdnUrl,
                fileId: fileId,
                publicId: fileId
              });
            } catch (parseError) {
              console.error('❌ Javobni parse qilishda xatolik:', parseError);
              console.error('❌ Response data:', responseData);
              reject(new Error(`Uploadcare javobini o'qishda xatolik: ${responseData}`));
            }
          } else {
            console.error('❌ Uploadcare xatolik:', res.statusCode);
            console.error('❌ Response data:', responseData);
            reject(new Error(`Uploadcare xatolik (${res.statusCode}): ${responseData}`));
          }
        });
      });
      
      req.on('error', (err) => {
        // Xatolik bo'lsa lokal faylni o'chirish
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        console.error('❌ Uploadcare so\'rov xatoligi:', err);
        reject(new Error(`Uploadcare so\'rov xatoligi: ${err.message}`));
      });
      
      // FormData ni yuborish
      form.pipe(req);
    });
  } catch (err) {
    // Xatolik bo'lsa lokal faylni o'chirish
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    console.error('❌ Uploadcare yuklash xatoligi:', err);
    throw new Error(`Rasm yuklashda xatolik: ${err.message}`);
  }
};

// Rasmni Uploadcare dan o'chirish
const deleteFromUploadcare = async (fileId) => {
  if (!secretKey) {
    console.warn('⚠️  Uploadcare secret key topilmadi. Fayl o\'chirilmaydi.');
    return false;
  }
  
  try {
    // Uploadcare REST API orqali faylni o'chirish
    const url = require('url');
    
    const apiUrl = `https://api.uploadcare.com/files/${fileId}/`;
    const parsedUrl = url.parse(apiUrl);
    
    const authString = Buffer.from(`${publicKey}:${secretKey}`).toString('base64');
    
    return new Promise((resolve, reject) => {
      const options = {
        hostname: parsedUrl.hostname,
        path: parsedUrl.path,
        method: 'DELETE',
        headers: {
          'Authorization': `Uploadcare.Simple ${publicKey}:${secretKey}`,
          'Content-Type': 'application/json'
        }
      };
      
      const req = https.request(options, (res) => {
        if (res.statusCode === 200 || res.statusCode === 204) {
          resolve(true);
        } else {
          let errorData = '';
          res.on('data', (chunk) => {
            errorData += chunk;
          });
          res.on('end', () => {
            console.error('Uploadcare dan fayl o\'chirishda xatolik:', res.statusCode, errorData);
            resolve(false);
          });
        }
      });
      
      req.on('error', (err) => {
        console.error('Faylni o\'chirishda xatolik:', err);
        resolve(false);
      });
      
      req.end();
    });
  } catch (err) {
    console.error('Faylni o\'chirishda xatolik:', err);
    return false;
  }
};

// Ko'p rasmlarni yuklash
const uploadMultipleToUploadcare = async (files, folder = 'alcohol_shop') => {
  try {
    const uploadPromises = files.map(file => uploadToUploadcare(file.path, folder));
    return await Promise.all(uploadPromises);
  } catch (err) {
    throw new Error('Ko\'p rasmlarni yuklashda xatolik: ' + err.message);
  }
};

module.exports = {
  uploadToUploadcare,
  deleteFromUploadcare,
  uploadMultipleToUploadcare
};

