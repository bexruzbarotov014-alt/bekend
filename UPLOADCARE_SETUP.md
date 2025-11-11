# Uploadcare Sozlash - Ko'rsatma

## Uploadcare nima?

Uploadcare - bu fayl yuklash va boshqarish xizmati bo'lib, O'zbekistonda ishonchli ishlaydi. Cloudinary o'rniga ishlatish mumkin.

## 1. Uploadcare Akkaunt Yaratish

1. [Uploadcare](https://uploadcare.com/) veb-saytiga kiring
2. **"Sign Up"** tugmasini bosing
3. Email, parol va ma'lumotlaringizni kiriting
4. Akkauntingizni tasdiqlang

## 2. Project Yaratish

1. Dashboard'ga kiring
2. **"Create Project"** yoki **"New Project"** tugmasini bosing
3. Project nomini kiriting (masalan: "alcohol-shop")
4. Project yaratiladi

## 3. API Keys Olish

1. Dashboard'dan **"API Keys"** yoki **"Settings"** → **"API Keys"** bo'limiga o'ting
2. Quyidagi key'larni ko'rasiz:
   - **Public Key** (masalan: `demopublickey`)
   - **Secret Key** (masalan: `demoprivatekey`)

**Eslatma:** Secret Key ni xavfsiz saqlang!

## 4. .env Faylini Sozlash

`.env` faylida quyidagilarni qo'shing:

```env
# Uploadcare Configuration
UPLOADCARE_PUBLIC_KEY=your_uploadcare_public_key
UPLOADCARE_SECRET_KEY=your_uploadcare_secret_key
```

### Misol:

```env
UPLOADCARE_PUBLIC_KEY=demopublickey
UPLOADCARE_SECRET_KEY=demoprivatekey
```

## 5. Paketni O'rnatish

Paket allaqachon o'rnatilgan. Agar o'rnatilmagan bo'lsa:

```bash
npm install @uploadcare/upload-client
```

## 6. Tekshirish

Server ni ishga tushiring:

```bash
npm run dev
```

Console'da quyidagi xabar ko'rinishi kerak:
```
✅ MongoDB ulandi
🚀 Server 5000 portda ishlamoqda
```

Agar Uploadcare sozlanmagan bo'lsa:
```
⚠️  Uploadcare sozlamalari topilmadi. Rasmlar yuklanmaydi.
⚠️  .env faylida UPLOADCARE_PUBLIC_KEY ni belgilang.
```

## 7. Rasm Yuklash

Rasm yuklash endpoint'i:
```
POST /api/products
Headers: Authorization: Bearer <token>
Body: multipart/form-data
  - images: file (rasm fayli)
  - name: string
  - brand: string
  - category: string
  - ...
```

Yuklangan rasm URL'i quyidagi formatda bo'ladi:
```
https://ucarecdn.com/{file-uuid}/
```

## Xavfsizlik

1. **Secret Key ni xavfsiz saqlang:**
   - `.env` faylini `.gitignore` ga qo'shing
   - `.env` faylini GitHub'ga yuklamang
   - Production'da environment variables ishlating

2. **Public Key:**
   - Public key frontend'da ishlatilishi mumkin
   - Bu xavfsiz, chunki u faqat yuklash uchun ishlatiladi

## Uploadcare Afzalliklari

1. **O'zbekistonda ishonchli ishlaydi**
2. **Tez CDN**
3. **Bepul tier mavjud** (3 GB storage, 3 GB traffic/oy)
4. **Oson integratsiya**
5. **Rasmlarni avtomatik optimizatsiya qiladi**

## Qo'shimcha Ma'lumotlar

- [Uploadcare Documentation](https://uploadcare.com/docs/)
- [Uploadcare API Reference](https://uploadcare.com/api-refs/rest-api/)
- [Uploadcare Node.js SDK](https://uploadcare.com/docs/api_reference/upload/nodejs/)

## Xatoliklar

### "Uploadcare sozlanmagan"
- `.env` faylida `UPLOADCARE_PUBLIC_KEY` ni tekshiring
- Key to'g'ri formatda ekanligini tekshiring

### "Rasm yuklashda xatolik"
- Internet ulanishini tekshiring
- Uploadcare akkauntingizda storage limitini tekshiring
- Fayl hajmini tekshiring (maksimum: 100 MB)

### "File not found"
- Lokal fayl to'g'ri yaratilganligini tekshiring
- Multer sozlamalarini tekshiring

