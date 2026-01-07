# 🚀 Quick Setup Guide - Upin Lab

## ขั้นตอนด่วน (5 นาที)

### 1. Supabase Setup (3 นาที)

#### ก. สร้างโปรเจกต์
1. ไปที่ https://supabase.com → Login
2. คลิก **New Project**
3. กรอกข้อมูล → รอให้สร้างเสร็จ

#### ข. รัน Database Schema
1. ไปที่ **SQL Editor** ใน Supabase Dashboard
2. เปิดไฟล์ `setup-supabase.sql` ในโปรเจกต์
3. คัดลอกโค้ดทั้งหมด → วางใน SQL Editor
4. คลิก **Run** ✅

#### ค. ปิด Email Confirmation
1. ไปที่ **Authentication** → **Settings**
2. ปิด **"Enable email confirmations"**
3. คลิก **Save** ✅

### 2. Environment Variables (1 นาที)

1. ไปที่ Supabase Dashboard → **Settings** → **API**
2. คัดลอก:
   - **Project URL**
   - **anon public** key

3. สร้างไฟล์ `.env.local` ในโปรเจกต์:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

4. แทนที่ค่าด้วยข้อมูลจาก Supabase ✅

### 3. รันโปรเจกต์ (1 นาที)

```bash
npm run dev
```

เปิดเบราว์เซอร์ไปที่: **http://localhost:3000**

### 4. ทดสอบ (30 วินาที)

1. ไปที่ `/login`
2. คลิก **"สมัครสมาชิก"**
3. กรอกอีเมล/รหัสผ่าน
4. คลิก **"ลงทะเบียน"**
5. ควรจะ login ได้ทันทีและ redirect ไป `/dashboard` ✅

---

## ✅ Checklist

- [ ] สร้าง Supabase Project
- [ ] รัน `setup-supabase.sql`
- [ ] ปิด Email Confirmation
- [ ] สร้าง `.env.local` พร้อม credentials
- [ ] รัน `npm run dev`
- [ ] ทดสอบ Signup/Login สำเร็จ

---

## 🆘 ถ้ามีปัญหา

ดูที่ `SUPABASE_SETUP.md` สำหรับรายละเอียดเพิ่มเติมและ troubleshooting

---

## 📝 สร้าง Admin Account

หลังจาก signup แล้ว ให้สร้าง admin account:

1. ไปที่ Supabase Dashboard → **Table Editor** → **profiles**
2. หา user ที่เพิ่งสร้าง
3. แก้ไข `role` เป็น `admin` หรือ `super_admin`
4. บันทึก

หรือใช้ SQL:
```sql
UPDATE public.profiles 
SET role = 'super_admin' 
WHERE email = 'your-email@example.com';
```

---

**พร้อมใช้งานแล้ว! 🎉**







