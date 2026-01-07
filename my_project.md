# Upin Lab – Final System Blueprint (Ready to Code)

> เอกสารนี้คือ **Blueprint เวอร์ชันสุดท้าย** สำหรับเริ่มเขียนโค้ดจริง
> เป้าหมาย: ทำ MVP ให้เสร็จภายใน 3 วัน และเปิดขายได้จริง

---

## 1. Brand & Product Definition

**Product Name:** Upin Lab

**Concept:**
> ห้องทดลองความรู้ + AI + Automation แบบเป็นกันเอง
> เรียนก่อน เก่งทีหลัง ทดลองได้ ไม่ซีเรียส

**Target User:**
- Creator / Dev / คนทำงาน
- คนอยากใช้ AI ให้ทำงานแทน
- คนอยากเรียนแบบไม่เป็นทางการ

---

## 2. Tech Stack (Lock Spec)

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion

### Backend / Infra
- Supabase
  - Auth (Email / Google)
  - PostgreSQL
  - Storage (Video / File)
  - Row Level Security (RLS)

### Deployment
- Vercel

---

## 3. System Roles

| Role | Description |
|----|----|
| guest | ยังไม่ login |
| member | ซื้อคอร์สแล้ว |
| diamond | คอร์ส + Program |
| admin | จัดการระบบ |

---

## 4. Database Schema (MVP – SQL Ready)

### users (supabase auth)
```sql
id uuid (PK)
email text
role text default 'guest'
created_at timestamp
```

### courses
```sql
id uuid (PK)
title text
description text
cover_image text
is_free boolean default false
required_role text default 'member'
created_at timestamp
```

### lessons
```sql
id uuid (PK)
course_id uuid (FK)
title text
video_url text
order_index int
created_at timestamp
```

### programs
```sql
id uuid (PK)
name text
description text
version text
required_role text default 'diamond'
download_url text
created_at timestamp
```

### coupons
```sql
id uuid (PK)
code text UNIQUE
description text
discount_type text default 'percentage' -- 'percentage' or 'fixed'
discount_value numeric
target_role text default 'member' -- role ที่จะได้รับหลังใช้คูปอง
max_uses int -- จำนวนครั้งที่ใช้ได้ (null = ไม่จำกัด)
current_uses int default 0
is_active boolean default true
expires_at timestamp
created_at timestamp
```

### coupon_usages
```sql
id uuid (PK)
coupon_id uuid (FK)
user_id uuid (FK)
used_at timestamp
```

---

## 5. Next.js Folder Structure (App Router)

```bash
app/
 ├─ (public)/
 │   ├─ page.tsx              # Home
 │   ├─ courses/page.tsx
 │   ├─ pricing/page.tsx
 │   └─ login/page.tsx

 ├─ (dashboard)/
 │   ├─ layout.tsx            # Auth Guard
 │   ├─ page.tsx              # My Lab
 │   ├─ courses/
 │   │   ├─ page.tsx
 │   │   └─ [id]/page.tsx
 │   └─ programs/page.tsx

 ├─ api/
 │   └─ auth/

lib/
 ├─ supabaseClient.ts
 ├─ auth.ts
 └─ roleGuard.ts

components/
 ├─ ui/
 ├─ CourseCard.tsx
 └─ ProgramCard.tsx
```

---

## 6. Auth & Role Guard (Concept)

### Logic
- ทุกหน้าใน `(dashboard)` ต้อง login
- ตรวจ role ก่อนเข้าคอร์ส / program

**Pseudo Logic**
```ts
if (!user) redirect('/login')
if (user.role < required_role) redirect('/pricing')
```

---

## 7. MVP Feature Scope (ไม่เพิ่มแล้ว)

### ทำ
- Login / Register
- Landing Page
- Course List
- Lesson Video Page
- Program Download
- Role-based Access
- Coupon System (สร้าง/ใช้คูปอง)

### ไม่ทำ (Phase หน้า)
- Affiliate
- Coin / Reward
- Chat / Community

---

## 8. 3-Day Execution Plan

### Day 1 – Foundation
- Setup Next.js + Tailwind
- Connect Supabase
- Auth (Login / Logout)
- Home Page

### Day 2 – Core Product
- Course Schema
- Course + Lesson Page
- Role Guard

### Day 3 – Sell & Deploy
- Pricing Page
- Program Download
- Dashboard
- Deploy Vercel

---

## 9. Launch Checklist

- [ ] สมัคร / Login ได้
- [ ] ดูคอร์สได้ตามสิทธิ์
- [ ] ดาวน์โหลด Program ได้
- [ ] หน้า Home ขายได้

---

## 10. Final Notes

> ถ้าระบบนี้เสร็จ = คุณมีสินค้า
> ไม่ต้องสมบูรณ์ แค่ "ขายได้"

**Upin Lab = Learn • Build • Play**

