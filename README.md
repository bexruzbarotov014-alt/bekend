# Alcohol Shop Backend API

Backend API serveri Node.js, Express va MongoDB bilan qurilgan.

## O'rnatish

1. Dependencies ni o'rnatish:
```bash
npm install
```

2. `.env` faylini yaratish:
```bash
# .env faylini yaratib, quyidagi ma'lumotlarni to'ldiring:
```

## Environment Variables (.env)

`.env` faylini `bekend` papkasida yarating va quyidagi ma'lumotlarni kiriting:

```env
# MongoDB Cloud (Atlas) Connection String
# MongoDB Atlas'dan olingan connection string ni shu yerga qo'ying
# Format: mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/alcohol_shop?retryWrites=true&w=majority

# Server Port (ixtiyoriy, default: 5000)
PORT=5000

# JWT Secret Key (xavfsiz random string yaratishingiz kerak)
# Bu key tokenlarni shifrlash uchun ishlatiladi
# Production'da mutlaqo o'zgartiring!
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Uploadcare Configuration (rasmlarni saqlash uchun)
# Uploadcare akkauntingizdan olingan ma'lumotlar
UPLOADCARE_PUBLIC_KEY=your_uploadcare_public_key
UPLOADCARE_SECRET_KEY=your_uploadcare_secret_key

# Environment (development yoki production)
NODE_ENV=development
```

## MongoDB Cloud (Atlas) Sozlash

1. [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) ga kiring
2. Yangi cluster yarating (free tier mavjud)
3. Database Access'da yangi user yarating
4. Network Access'da IP manzilingizni qo'shing (0.0.0.0/0 - barcha IP'lardan)
5. Connect -> Connect your application -> Connection string ni oling
6. Connection string ni `.env` faylida `MONGO_URI` ga qo'ying

## Uploadcare Sozlash

1. [Uploadcare](https://uploadcare.com/) ga kiring
2. Free akkaunt yarating
3. Dashboard'dan Public Key va Secret Key ni oling
4. `.env` faylida Uploadcare ma'lumotlarini kiriting

Batafsil ko'rsatma: `UPLOADCARE_SETUP.md` faylini ko'ring.

## Ishga tushirish

### Development mode (nodemon bilan):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

### Admin yaratish:
```bash
npm run seed
```

Bu komanda `admin` username va `admin123` parol bilan admin yaratadi.
**Eslatma:** Production'da parolni o'zgartiring!

## API Endpoints

### Products
- `GET /api/products` - Barcha mahsulotlar (pagination, filter, search)
- `GET /api/products/:id` - Bitta mahsulot
- `POST /api/products` - Yangi mahsulot qo'shish (Admin)
- `PUT /api/products/:id` - Mahsulotni yangilash (Admin)
- `DELETE /api/products/:id` - Mahsulotni o'chirish (Admin)
- `GET /api/products/stats/categories` - Kategoriyalar bo'yicha statistika

### Orders
- `POST /api/orders` - Yangi buyurtma yaratish
- `GET /api/orders` - Barcha buyurtmalar (Admin)
- `GET /api/orders/:id` - Bitta buyurtma (Admin)
- `PATCH /api/orders/:id/status` - Buyurtma holatini o'zgartirish (Admin)
- `GET /api/orders/stats/dashboard` - Dashboard statistika (Admin)

### Admin
- `POST /api/admin/login` - Admin login
- `POST /api/admin/register` - Admin ro'yxatdan o'tkazish (faqat development)
- `GET /api/admin/profile` - Admin profili (Admin)
- `GET /api/admin/verify` - Token tekshirish (Admin)

### Health Check
- `GET /api/health` - Server holati

## Authentication

Admin endpoint'lar uchun JWT token kerak:
```
Authorization: Bearer <token>
```

Token `POST /api/admin/login` endpoint'idan olinadi.

## Xatoliklar

Agar MongoDB yoki Uploadcare sozlanmagan bo'lsa, server ishga tushadi, lekin tegishli funksiyalar ishlamaydi. Console'da xatolik xabarlari ko'rsatiladi.

## Eslatmalar

- Production'da `JWT_SECRET` ni mutlaqo o'zgartiring!
- Production'da admin register endpoint'i o'chiriladi
- Uploadcare sozlanmagan bo'lsa, rasm yuklash ishlamaydi
- MongoDB Cloud ishlatayotgan bo'lsangiz, Network Access'da IP manzilingizni qo'shing
- Uploadcare O'zbekistonda ishonchli ishlaydi (Cloudinary o'rniga)

