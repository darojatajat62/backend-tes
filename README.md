# 🔐 Authentication & Authorization API  
API REST Node.js yang tangguh untuk sistem autentikasi, otorisasi, dan kontrol akses berbasis peran (RBAC) yang dibangun menggunakan **Express.js** dan **Prisma ORM**.

---

## 🚀 Fitur Utama

### 🔑 Autentikasi & Otorisasi
- Autentikasi berbasis JWT Access Token & Refresh Token
- Mendukung login dengan banyak role (multi-role)
- Sistem Role-Based Access Control (RBAC)
- Middleware izin granular berdasarkan per role & menu

### 📦 Manajemen Menu & Perizinan
- Menu dinamis dari database
- Sistem izin per menu (CRUD, akses halaman, dll.)

### 👤 Manajemen Pengguna
- CRUD lengkap
- Assign role multiple
- Search + Pagination

### 🛡️ Keamanan
- Rate limiting
- CORS
- Helmet security
- Validasi input (Joi)

### 📘 Dokumentasi API
- Swagger / OpenAPI UI → `/api-docs`

### 🗄️ Prisma ORM
- Schema database terstruktur
- Query type-safe
- Migration & seeding

---

## 📁 Desain ERD

![ERD](https://raw.githubusercontent.com/darojatajat62/backend-tes/main/images/erd.png)

---

## 📐 Wireframe / Mockup

### Warframe/Mockup 1
![Warframe/Mockup 1](https://raw.githubusercontent.com/darojatajat62/backend-tes/main/images/mockup1.png)

### Warframe/Mockup 2
![Warframe/Mockup 2](https://raw.githubusercontent.com/darojatajat62/backend-tes/main/images/mockup2.png)

### Warframe/Mockup 3
![Warframe/Mockup 3](https://raw.githubusercontent.com/darojatajat62/backend-tes/main/images/mockup3.png)

### Dokumentasi Rest Api
[Dokumentasi Rest Api](https://raw.githubusercontent.com/darojatajat62/backend-tes/main/images/dokumentasi.png)
---

## 🛠️ Prasyarat

Pastikan sudah terinstall:
- Node.js ≥ 18.x
- PostgreSQL
- npm atau yarn

---

## 📥 Instalasi Lengkap (1x Copy–Paste)

### Jalankan perintah berikut:

```bash
git clone https://github.com/username-anda/nama-repo.git
cd nama-repo

npm install

cp .env.example .env

# Edit .env sesuai kebutuhan Anda:
# DATABASE_URL="postgresql://username:password@localhost:5432/auth_db"
# ACCESS_TOKEN_SECRET=your-access-token-secret
# REFRESH_TOKEN_SECRET=your-refresh-token-secret
# ACCESS_TOKEN_EXPIRY=15m
# REFRESH_TOKEN_EXPIRY=7d
# NODE_ENV=development
# PORT=3000

Setup Database & Prisma
# Generate Prisma Client
npx prisma generate
# Membuat tabel dan sinkronisasi schema ke database (tanpa migration file)
npx prisma db push
# Menjalankan file seed untuk mengisi data awal database
npx prisma db seed

npm run dev
# npm start (untuk production)


Menjalankan Server
http://localhost:3000

Menjalankan Dokumentasi REST API
http://localhost:3000/api-docs