-- ============================================
-- Upin Lab - Supabase Setup Script
-- ============================================
-- คัดลอกโค้ดทั้งหมดนี้ไปวางใน Supabase SQL Editor
-- แล้วคลิก Run หรือกด Ctrl+Enter
-- ============================================

-- 1. สร้างตาราง profiles (ถ้ายังไม่มี)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  email text,
  role text DEFAULT 'guest',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. สร้างตาราง courses
CREATE TABLE IF NOT EXISTS public.courses (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  title text NOT NULL,
  description text,
  instructor text,
  cover_image text,
  is_free boolean DEFAULT false,
  required_role text DEFAULT 'member',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. สร้างตาราง lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id uuid REFERENCES public.courses NOT NULL,
  title text NOT NULL,
  video_url text,
  order_index int DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. สร้างตาราง programs
CREATE TABLE IF NOT EXISTS public.programs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  version text,
  required_role text DEFAULT 'diamond',
  download_url text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

-- 6. สร้าง RLS Policies สำหรับ profiles
-- Policy: ทุกคนสามารถดู profiles ได้
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone."
  ON profiles FOR SELECT
  USING ( true );

-- Policy: User สามารถสร้าง profile ของตัวเองได้
DROP POLICY IF EXISTS "Users can insert their own profile." ON public.profiles;
CREATE POLICY "Users can insert their own profile."
  ON profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

-- Policy: User สามารถแก้ไข profile ของตัวเองได้
DROP POLICY IF EXISTS "Users can update own profile." ON public.profiles;
CREATE POLICY "Users can update own profile."
  ON profiles FOR UPDATE
  USING ( auth.uid() = id );

-- Policy: Super Admin สามารถแก้ไข profile ของใครก็ได้
DROP POLICY IF EXISTS "Super Admin can update any profile." ON public.profiles;
CREATE POLICY "Super Admin can update any profile."
  ON profiles FOR UPDATE
  USING ( 
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'super_admin'
    )
  );

-- 7. สร้าง RLS Policies สำหรับ courses
-- Policy: ทุกคนสามารถดู courses ได้
DROP POLICY IF EXISTS "Public courses are viewable by everyone." ON public.courses;
CREATE POLICY "Public courses are viewable by everyone."
  ON courses FOR SELECT
  USING ( true );

-- Policy: Admin เท่านั้นที่สามารถสร้าง/แก้ไข/ลบ courses ได้
DROP POLICY IF EXISTS "Admins can manage courses." ON public.courses;
CREATE POLICY "Admins can manage courses."
  ON courses FOR ALL
  USING ( 
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- 8. สร้าง RLS Policies สำหรับ lessons
-- Policy: ทุกคนสามารถดู lessons ได้
DROP POLICY IF EXISTS "Public lessons are viewable by everyone." ON public.lessons;
CREATE POLICY "Public lessons are viewable by everyone."
  ON lessons FOR SELECT
  USING ( true );

-- Policy: Admin เท่านั้นที่สามารถจัดการ lessons ได้
DROP POLICY IF EXISTS "Admins can manage lessons." ON public.lessons;
CREATE POLICY "Admins can manage lessons."
  ON lessons FOR ALL
  USING ( 
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- 9. สร้าง RLS Policies สำหรับ programs
-- Policy: ทุกคนสามารถดู programs ได้
DROP POLICY IF EXISTS "Public programs are viewable by everyone." ON public.programs;
CREATE POLICY "Public programs are viewable by everyone."
  ON programs FOR SELECT
  USING ( true );

-- Policy: Admin เท่านั้นที่สามารถจัดการ programs ได้
DROP POLICY IF EXISTS "Admins can manage programs." ON public.programs;
CREATE POLICY "Admins can manage programs."
  ON programs FOR ALL
  USING ( 
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
    )
  );

-- 10. สร้าง Function สำหรับสร้าง profile อัตโนมัติ
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (new.id, new.email, 'guest');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 11. สร้าง Trigger สำหรับสร้าง profile เมื่อมี user ใหม่
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- 12. สร้าง Indexes เพื่อเพิ่มประสิทธิภาพ
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON public.lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_order ON public.lessons(course_id, order_index);

-- ============================================
-- เสร็จสิ้น! ตรวจสอบว่าไม่มี error
-- ============================================
-- ต่อไป:
-- 1. ไปที่ Authentication → Settings
-- 2. ปิด "Enable email confirmations" (สำหรับ Development)
-- 3. ตั้งค่า Environment Variables ใน .env.local
-- 4. ทดสอบ Signup/Login
-- ============================================

