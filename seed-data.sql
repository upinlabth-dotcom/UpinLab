-- ============================================
-- Upin Lab - Seed Data (ข้อมูลตัวอย่าง)
-- ============================================
-- คัดลอกโค้ดทั้งหมดนี้ไปวางใน Supabase SQL Editor
-- แล้วคลิก Run หรือกด Ctrl+Enter
-- ============================================

-- 1. สร้างคอร์สตัวอย่าง
INSERT INTO public.courses (title, description, instructor, cover_image, is_free, required_role)
VALUES
  (
    'AI Fundamentals - พื้นฐาน AI สำหรับผู้เริ่มต้น',
    'เรียนรู้พื้นฐานของ Artificial Intelligence ตั้งแต่เริ่มต้น ครอบคลุม Machine Learning, Deep Learning, และการใช้งาน AI ในชีวิตประจำวัน',
    'Upin Lab Team',
    NULL,
    true,
    'guest'
  ),
  (
    'Prompt Engineering Mastery',
    'เทคนิคการเขียน Prompt ที่มีประสิทธิภาพสำหรับ ChatGPT, Claude, และ AI Models อื่นๆ พร้อมตัวอย่างจริง',
    'Upin Lab Team',
    NULL,
    false,
    'member'
  ),
  (
    'AI Automation with Make.com',
    'สร้าง Automation Workflow ด้วย Make.com (Integromat) เชื่อมต่อ AI กับ Tools ต่างๆ เพื่อเพิ่มประสิทธิภาพการทำงาน',
    'Upin Lab Team',
    NULL,
    false,
    'member'
  ),
  (
    'Advanced AI Workflows',
    'คอร์สขั้นสูงสำหรับสร้าง AI Workflows ที่ซับซ้อน รวมถึงการสร้าง Custom AI Tools และ Integration',
    'Upin Lab Team',
    NULL,
    false,
    'diamond'
  );

-- 2. สร้างบทเรียนสำหรับคอร์สแรก (AI Fundamentals - Free)
-- ใช้ subquery เพื่อหา course_id
INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'แนะนำคอร์ส - AI คืออะไร?',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  1
FROM public.courses c
WHERE c.title = 'AI Fundamentals - พื้นฐาน AI สำหรับผู้เริ่มต้น'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'Machine Learning พื้นฐาน',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  2
FROM public.courses c
WHERE c.title = 'AI Fundamentals - พื้นฐาน AI สำหรับผู้เริ่มต้น'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'Deep Learning และ Neural Networks',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  3
FROM public.courses c
WHERE c.title = 'AI Fundamentals - พื้นฐาน AI สำหรับผู้เริ่มต้น'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'การใช้งาน AI Tools ในชีวิตประจำวัน',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  4
FROM public.courses c
WHERE c.title = 'AI Fundamentals - พื้นฐาน AI สำหรับผู้เริ่มต้น'
LIMIT 1;

-- 3. สร้างบทเรียนสำหรับคอร์ส Prompt Engineering
INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'Introduction to Prompt Engineering',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  1
FROM public.courses c
WHERE c.title = 'Prompt Engineering Mastery'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'เทคนิคการเขียน Prompt ที่มีประสิทธิภาพ',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  2
FROM public.courses c
WHERE c.title = 'Prompt Engineering Mastery'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'Advanced Prompt Patterns',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  3
FROM public.courses c
WHERE c.title = 'Prompt Engineering Mastery'
LIMIT 1;

-- 4. สร้างบทเรียนสำหรับคอร์ส AI Automation
INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'แนะนำ Make.com และการตั้งค่า',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  1
FROM public.courses c
WHERE c.title = 'AI Automation with Make.com'
LIMIT 1;

INSERT INTO public.lessons (course_id, title, video_url, order_index)
SELECT
  c.id,
  'สร้าง Automation Workflow แรกของคุณ',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  2
FROM public.courses c
WHERE c.title = 'AI Automation with Make.com'
LIMIT 1;

-- 5. สร้าง Programs ตัวอย่าง
INSERT INTO public.programs (name, description, version, required_role, download_url)
VALUES
  (
    'Upin AI Assistant',
    'AI Assistant Tool สำหรับช่วยงานอัตโนมัติ พร้อมฟีเจอร์ Chat, Document Processing, และ Task Automation',
    '1.0.0',
    'diamond',
    'https://github.com/upinlab/ai-assistant/releases/latest'
  ),
  (
    'Prompt Template Library',
    'ชุด Prompt Templates ที่พร้อมใช้งานสำหรับ ChatGPT, Claude, และ AI Models อื่นๆ มากกว่า 100+ Templates',
    '2.1.0',
    'diamond',
    'https://github.com/upinlab/prompt-templates/releases/latest'
  ),
  (
    'Automation Toolkit',
    'ชุด Tools สำหรับสร้าง Automation Workflows รวมถึง Integrations, Scripts, และ Templates',
    '1.5.0',
    'diamond',
    'https://github.com/upinlab/automation-toolkit/releases/latest'
  );

-- 6. ตรวจสอบข้อมูลที่สร้าง
SELECT 
  'Courses' as table_name,
  COUNT(*) as count
FROM public.courses
UNION ALL
SELECT 
  'Lessons' as table_name,
  COUNT(*) as count
FROM public.lessons
UNION ALL
SELECT 
  'Programs' as table_name,
  COUNT(*) as count
FROM public.programs;

-- ============================================
-- เสร็จสิ้น! ข้อมูลตัวอย่างถูกสร้างแล้ว
-- ============================================
-- ตรวจสอบข้อมูล:
-- 1. ไปที่ Table Editor → courses (ควรมี 4 คอร์ส)
-- 2. ไปที่ Table Editor → lessons (ควรมีบทเรียนหลายบท)
-- 3. ไปที่ Table Editor → programs (ควรมี 3 programs)
-- ============================================

