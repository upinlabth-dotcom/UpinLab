import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CourseCard } from '@/components/CourseCard'
import InstructorCard from '@/components/InstructorCard'
import StatsCounter from '@/components/StatsCounter'
import {
    BookOpen, Users, Clock, Sparkles, Code, Zap, Award, Star, ArrowRight, Play, Rocket, Brain, Bot,
    GraduationCap, TrendingUp, CheckCircle2, Target, Shield, Heart, MessageCircle, Mail,
    Ticket, FileText, Package, Crown, Gem, ChevronRight
} from 'lucide-react'
import { GradientOrb, SparkleStars, FloatingCircles, WavePattern, GlowingDots } from '@/components/svg/DecorativeElements'
import { LogoIcon, AIBrainIcon, RocketIcon, CrownIcon, TrophyIcon, ShieldCheckIcon, CirclePattern } from '@/components/svg/LuxuryIcons'

export default async function LandingPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    const [
        { data: featuredCourses },
        { data: newCourses },
        { data: boostedCourses },
        { data: instructors },
        statsResult
    ] = await Promise.all([
        supabase.from('courses').select(`*, instructor:instructor_profiles(*, profiles(*))`).eq('is_featured', true).limit(4),
        supabase.from('courses').select(`*, instructor:instructor_profiles(*, profiles(*))`).order('created_at', { ascending: false }).limit(4),
        supabase.from('course_promotions').select(`*, course:courses(*, instructor:instructor_profiles(*, profiles(*))), promotion_type:promotion_types(slug, boost_weight)`).eq('is_active', true).gt('expires_at', new Date().toISOString()).limit(8),
        supabase.from('instructor_profiles').select('*, profiles(*)').eq('status', 'active').order('rating', { ascending: false }).limit(3),
        supabase.rpc('get_homepage_stats')
    ])

    const stats = statsResult.data?.[0] || { total_students: 0, total_courses: 0, total_instructors: 0, total_lessons: 0 }

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/30 via-white to-pink-50/20 overflow-hidden">
            {/* Luxury Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <GradientOrb className="w-[600px] h-[600px] -top-40 -right-40" color="rose" />
                <GradientOrb className="w-[500px] h-[500px] top-1/3 -left-60" color="violet" />
                <GradientOrb className="w-[400px] h-[400px] bottom-20 right-1/4" color="cyan" />
                <div className="absolute top-20 left-20 w-40 h-40 opacity-30">
                    <SparkleStars />
                </div>
                <div className="absolute bottom-40 right-20 w-60 h-60 opacity-20">
                    <FloatingCircles />
                </div>
            </div>

            {/* Premium Navigation */}
            <nav className="sticky top-0 z-50 luxury-glass border-b border-white/30">
                <div className="container mx-auto px-4 h-20 flex items-center justify-between">
                    <Link href="/" className="group flex items-center gap-3">
                        <div className="relative w-12 h-12">
                            <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity" />
                            <div className="relative w-12 h-12">
                                <LogoIcon animated />
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-black text-2xl tracking-tight text-luxury-gradient">
                                UPIN LAB
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">
                                AI Learning Platform
                            </span>
                        </div>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <Link href="/courses" className="text-slate-600 hover:text-rose-500 font-medium transition-colors underline-luxury">
                            คอร์สเรียน
                        </Link>
                        <Link href="/pricing" className="text-slate-600 hover:text-rose-500 font-medium transition-colors underline-luxury">
                            แพ็คเกจ
                        </Link>
                        <Link href="/store/articles" className="text-slate-600 hover:text-rose-500 font-medium transition-colors underline-luxury">
                            บทความ
                        </Link>
                    </div>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <Button asChild className="btn-luxury text-white px-6 py-5 rounded-xl font-semibold">
                                <Link href="/dashboard">
                                    <Zap className="w-4 h-4 mr-2" />
                                    Dashboard
                                </Link>
                            </Button>
                        ) : (
                            <>
                                <Button asChild variant="ghost" className="hidden sm:flex text-slate-600 hover:text-rose-500 rounded-xl">
                                    <Link href="/login">เข้าสู่ระบบ</Link>
                                </Button>
                                <Button asChild className="btn-luxury text-white px-6 py-5 rounded-xl font-semibold">
                                    <Link href="/login">
                                        <Sparkles className="w-4 h-4 mr-2" />
                                        เริ่มต้นฟรี
                                    </Link>
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* ==================== HERO SECTION ==================== */}
            <section className="relative min-h-[90vh] flex items-center">
                <div className="absolute inset-0 bg-grid-pattern opacity-50" />

                <div className="container mx-auto px-4 py-20">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid lg:grid-cols-2 gap-16 items-center">
                            {/* Left Content */}
                            <div className="space-y-8 animate-slide-up">
                                {/* Premium Badge */}
                                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full luxury-glass shadow-luxury animate-float-badge">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                                        <Crown className="w-4 h-4 text-white" />
                                    </div>
                                    <span className="text-sm font-semibold text-slate-700">แพลตฟอร์มเรียน AI ที่ดีที่สุด</span>
                                    <span className="px-2 py-0.5 bg-rose-500 text-white text-xs font-bold rounded-full">NEW</span>
                                </div>

                                {/* Main Heading */}
                                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] text-shadow-luxury">
                                    <span className="text-slate-800">ห้องทดลอง</span>
                                    <br />
                                    <span className="text-slate-800">ความรู้</span>
                                    <br />
                                    <span className="text-luxury-gradient">AI + Automation</span>
                                </h1>

                                <p className="text-xl text-slate-600 leading-relaxed max-w-xl">
                                    เรียนรู้เทคโนโลยีล้ำสมัยจากผู้เชี่ยวชาญตัวจริง พัฒนาทักษะด้วย
                                    <span className="font-semibold text-rose-500"> AI และ Automation </span>
                                    ตั้งแต่พื้นฐานจนถึงขั้นสูง
                                </p>

                                {/* CTA Buttons */}
                                <div className="flex flex-wrap gap-4 pt-4">
                                    <Button asChild size="lg" className="btn-luxury text-white text-lg px-8 py-7 rounded-2xl font-bold group">
                                        <Link href="/courses">
                                            <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                                            เริ่มเรียนเลย
                                            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    </Button>
                                    <Link
                                        href="/pricing"
                                        className="group relative inline-flex items-center gap-2 text-lg px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 hover:scale-105 transition-all duration-300 overflow-hidden"
                                    >
                                        <span className="absolute inset-0 bg-gradient-to-r from-violet-600 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        <Gem className="relative w-5 h-5 group-hover:rotate-12 transition-transform" />
                                        <span className="relative">ดูแพ็คเกจ</span>
                                        <Sparkles className="relative w-4 h-4 animate-pulse" />
                                    </Link>
                                </div>

                                {/* Trust Indicators */}
                                <div className="flex items-center gap-6 pt-4">
                                    <div className="flex items-center gap-2">
                                        <div className="flex -space-x-2">
                                            {['bg-rose-500', 'bg-pink-500', 'bg-violet-500', 'bg-blue-500'].map((bg, i) => (
                                                <div key={i} className={`w-8 h-8 rounded-full ${bg} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>
                                                    {['S', 'M', 'P', 'A'][i]}
                                                </div>
                                            ))}
                                        </div>
                                        <span className="text-sm text-slate-500">+{stats.total_students || 13} นักเรียน</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                                        ))}
                                        <span className="text-sm text-slate-500 ml-1">4.9/5</span>
                                    </div>
                                </div>
                            </div>

                            {/* Right Visual */}
                            <div className="relative animate-slide-left delay-200">
                                {/* Main Card */}
                                <div className="relative z-10 premium-card p-8 shadow-luxury-colored">
                                    {/* Decorative elements */}
                                    <div className="absolute -top-4 -right-4 w-24 h-24 opacity-50">
                                        <CirclePattern />
                                    </div>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 gap-6">
                                        <StatsCounter
                                            value={stats.total_students || 13}
                                            suffix="+"
                                            label="นักเรียน"
                                            icon="users"
                                            iconColor="text-blue-500"
                                            iconBg="bg-blue-100"
                                        />
                                        <StatsCounter
                                            value={stats.total_courses || 9}
                                            suffix="+"
                                            label="คอร์สเรียน"
                                            icon="book"
                                            iconColor="text-rose-500"
                                            iconBg="bg-rose-100"
                                        />
                                        <StatsCounter
                                            value={stats.total_instructors || 2}
                                            suffix="+"
                                            label="ผู้สอน"
                                            icon="graduation"
                                            iconColor="text-violet-500"
                                            iconBg="bg-violet-100"
                                        />
                                        <StatsCounter
                                            value={stats.total_lessons || 29}
                                            suffix="+"
                                            label="บทเรียน"
                                            icon="clock"
                                            iconColor="text-emerald-500"
                                            iconBg="bg-emerald-100"
                                        />
                                    </div>

                                    {/* Featured badge */}
                                    <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                                                <Sparkles className="w-6 h-6 text-white" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">เริ่มต้นฟรี</p>
                                                <p className="text-sm text-slate-500">ไม่ต้องใช้บัตรเครดิต</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Floating Elements */}
                                <div className="absolute -top-8 -left-8 w-20 h-20 animate-float">
                                    <AIBrainIcon />
                                </div>
                                <div className="absolute -bottom-6 -right-6 w-16 h-16 animate-float-delayed">
                                    <RocketIcon />
                                </div>
                                <div className="absolute top-1/2 -left-12 w-14 h-14 animate-float" style={{ animationDelay: '-2s' }}>
                                    <TrophyIcon />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Wave Separator */}
                <div className="absolute bottom-0 left-0 right-0">
                    <WavePattern className="h-32" />
                </div>
            </section>

            {/* ==================== FEATURED COURSES ==================== */}
            <section className="relative py-24 bg-white">
                <div className="absolute inset-0 bg-dot-pattern opacity-30" />

                <div className="container mx-auto px-4 relative">
                    <div className="text-center mb-16 animate-slide-up">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200 mb-6">
                            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                            <span className="text-sm font-semibold text-amber-700">คอร์สแนะนำ</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-black text-slate-800 mb-4">
                            คอร์สยอดนิยม
                            <span className="text-luxury-gradient"> คัดสรรมาเพื่อคุณ</span>
                        </h2>
                        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
                            เรียนรู้จากคอร์สคุณภาพที่ผ่านการคัดสรรโดยทีมงาน
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {featuredCourses && featuredCourses.length > 0 ? (
                            featuredCourses.map((course, i) => (
                                <div key={course.id} className={`animate-slide-up delay-${(i + 1) * 100}`}>
                                    <div className="relative">
                                        <div className="absolute -top-3 -left-3 z-10 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5">
                                            <Star className="w-3 h-3 fill-white" /> แนะนำ
                                        </div>
                                        <CourseCard course={course} />
                                    </div>
                                </div>
                            ))
                        ) : (
                            [
                                { id: 'chatgpt', title: 'ChatGPT Mastery', desc: 'เรียนรู้การใช้ ChatGPT อย่างมืออาชีพ', price: 990, color: 'from-emerald-500 to-teal-500', icon: Brain },
                                { id: 'python', title: 'Python for AI', desc: 'พื้นฐาน Python สำหรับงาน AI', price: 1490, color: 'from-blue-500 to-cyan-500', icon: Code },
                                { id: 'automation', title: 'Automation 101', desc: 'สร้าง Bot อัตโนมัติด้วย No-Code', price: 790, color: 'from-violet-500 to-purple-500', icon: Bot },
                                { id: 'content', title: 'AI Content Creator', desc: 'สร้าง Content ด้วย AI', price: 1290, color: 'from-rose-500 to-pink-500', icon: Sparkles },
                            ].map((course, i) => (
                                <Link key={i} href="/courses" className={`block animate-slide-up delay-${(i + 1) * 100}`}>
                                    <Card className="premium-card border-0 overflow-hidden h-full">
                                        <div className="absolute -top-3 -left-3 z-10 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-lg flex items-center gap-1.5">
                                            <Star className="w-3 h-3 fill-white" /> แนะนำ
                                        </div>
                                        <div className={`h-40 bg-gradient-to-br ${course.color} relative overflow-hidden`}>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <course.icon className="w-20 h-20 text-white/20" />
                                            </div>
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                                        </div>
                                        <CardContent className="p-5">
                                            <h3 className="font-bold text-lg text-slate-800 mb-2">{course.title}</h3>
                                            <p className="text-sm text-slate-500 mb-4 line-clamp-2">{course.desc}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-xl font-black text-rose-600">฿{course.price.toLocaleString()}</span>
                                                <span className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-semibold">
                                                    ดูคอร์ส
                                                </span>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))
                        )}
                    </div>

                    <div className="text-center mt-12">
                        <Link
                            href="/courses"
                            className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 bg-[length:200%_100%] text-white text-lg font-bold shadow-lg shadow-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/40 hover:scale-105 animate-gradient-shift transition-all duration-300 overflow-hidden"
                        >
                            <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <BookOpen className="relative w-5 h-5 group-hover:rotate-[-10deg] transition-transform" />
                            <span className="relative">ดูคอร์สทั้งหมด</span>
                            <ArrowRight className="relative w-5 h-5 group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ==================== TRENDING SECTION ==================== */}
            <section className="relative py-24 bg-gradient-to-b from-white to-slate-50">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between mb-12">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
                                <TrendingUp className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-slate-800">กำลังมาแรง</h2>
                                <p className="text-slate-500">คอร์สที่ได้รับความสนใจสูงสุด</p>
                            </div>
                        </div>
                        <Link href="/courses?filter=trending" className="hidden md:flex items-center gap-2 text-rose-500 hover:text-rose-600 font-semibold">
                            ดูทั้งหมด <ChevronRight className="w-5 h-5" />
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {boostedCourses && boostedCourses.length > 0 ? (
                            boostedCourses.slice(0, 4).map((promo: any) => {
                                const course = promo.course
                                return (
                                    <Link key={promo.id} href={`/courses/${course.id}`} className="block">
                                        <Card className="premium-card border-0 overflow-hidden h-full">
                                            <div className="absolute top-3 right-3 z-10">
                                                <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1">
                                                    <TrendingUp className="w-3 h-3" /> Trending
                                                </span>
                                            </div>
                                            <div className="h-40 relative overflow-hidden">
                                                {course.cover_image ? (
                                                    <img src={course.cover_image} alt={course.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                                                        <BookOpen className="w-16 h-16 text-white/30" />
                                                    </div>
                                                )}
                                            </div>
                                            <CardContent className="p-5">
                                                <h3 className="font-bold text-slate-800 mb-2 line-clamp-1">{course.title}</h3>
                                                <p className="text-sm text-slate-500 mb-4 line-clamp-2">{course.description || 'เรียนรู้ทักษะใหม่'}</p>
                                                <div className="flex items-center justify-between">
                                                    {course.is_free ? (
                                                        <span className="text-lg font-bold text-emerald-600">ฟรี</span>
                                                    ) : (
                                                        <span className="text-lg font-bold text-rose-600">฿{(course.price_thb || 0).toLocaleString()}</span>
                                                    )}
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </Link>
                                )
                            })
                        ) : (
                            [
                                { title: 'Midjourney Pro', desc: 'สร้างภาพ AI ระดับมืออาชีพ', price: 890, growth: '+128%' },
                                { title: 'TikTok Automation', desc: 'ทำ TikTok อัตโนมัติ 24 ชม.', price: 1990, growth: '+89%' },
                                { title: 'AI Voice Clone', desc: 'สร้างเสียง AI เหมือนจริง', price: 1290, growth: '+67%' },
                                { title: 'NoCode Apps', desc: 'สร้างแอปโดยไม่ต้องเขียนโค้ด', price: 690, growth: '+54%' },
                            ].map((course, i) => (
                                <Link key={i} href="/courses" className="block">
                                    <Card className="premium-card border-0 overflow-hidden h-full">
                                        <div className="absolute top-3 right-3 z-10">
                                            <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-bold flex items-center gap-1">
                                                <TrendingUp className="w-3 h-3" /> {course.growth}
                                            </span>
                                        </div>
                                        <div className="h-40 bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                                            <Sparkles className="w-16 h-16 text-white/30" />
                                        </div>
                                        <CardContent className="p-5">
                                            <h3 className="font-bold text-slate-800 mb-2">{course.title}</h3>
                                            <p className="text-sm text-slate-500 mb-4">{course.desc}</p>
                                            <span className="text-lg font-bold text-rose-600">฿{course.price.toLocaleString()}</span>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </section>

            {/* ==================== PACKAGES SECTION ==================== */}
            <section className="relative py-24 bg-white overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] opacity-10">
                    <CirclePattern />
                </div>

                <div className="container mx-auto px-4 relative">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 border border-rose-200 mb-6 shadow-lg shadow-rose-500/10">
                            <Award className="w-4 h-4 text-rose-500" />
                            <span className="text-sm font-bold text-rose-600">แพ็กเกจ</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-6 leading-tight">
                            เลือกแพ็กเกจที่<span className="text-luxury-gradient">เหมาะกับคุณ</span>
                        </h2>
                        <p className="text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto">
                            เข้าถึงคอร์สและเครื่องมือทั้งหมดด้วยราคาสุดคุ้ม
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Guest */}
                        <Card className="premium-card border-0 overflow-hidden">
                            <CardHeader className="text-center pb-2 pt-8">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mb-4">
                                    <Users className="w-8 h-8 text-slate-500" />
                                </div>
                                <CardTitle className="text-2xl text-slate-800">Guest</CardTitle>
                                <p className="text-slate-500 text-sm">เริ่มต้นเรียนฟรี</p>
                            </CardHeader>
                            <CardContent className="space-y-6 pb-8">
                                <div className="text-center">
                                    <span className="text-5xl font-black text-slate-800">฿0</span>
                                    <span className="text-slate-500">/ตลอดชีพ</span>
                                </div>
                                <ul className="space-y-3">
                                    {['คอร์สฟรีทั้งหมด', 'บทความฟรี', 'Community Access', 'สะสมแต้มได้'].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-slate-600">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button asChild variant="outline" className="w-full rounded-xl py-6 border-2">
                                    <Link href={user ? "/dashboard" : "/login"}>
                                        {user ? "เข้าสู่ระบบแล้ว" : "สมัครฟรี"}
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Member - Popular */}
                        <Card className="premium-card border-2 border-rose-200 overflow-hidden relative scale-105 shadow-luxury-colored">
                            <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-center py-2.5 text-sm font-bold">
                                <Sparkles className="w-4 h-4 inline mr-2" />
                                ยอดนิยม
                            </div>
                            <CardHeader className="text-center pb-2 pt-14">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center mb-4 shadow-lg shadow-rose-500/30">
                                    <Star className="w-8 h-8 text-white" />
                                </div>
                                <CardTitle className="text-2xl text-slate-800">Member</CardTitle>
                                <p className="text-slate-500 text-sm">สำหรับผู้เริ่มต้นจริงจัง</p>
                            </CardHeader>
                            <CardContent className="space-y-6 pb-8">
                                <div className="text-center">
                                    <span className="text-sm text-slate-400 line-through">฿1,990</span>
                                    <div>
                                        <span className="text-5xl font-black text-rose-600">฿990</span>
                                        <span className="text-slate-500">/ตลอดชีพ</span>
                                    </div>
                                </div>
                                <ul className="space-y-3">
                                    {['ทุกอย่างใน Guest', 'คอร์ส Member ทั้งหมด', 'Programs & Tools', 'บทความพรีเมียม', 'Support Priority'].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-slate-600">
                                            <CheckCircle2 className="w-5 h-5 text-rose-500 flex-shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button asChild className="w-full btn-luxury text-white rounded-xl py-6 font-bold">
                                    <Link href="/payment?package=member">
                                        สมัคร Member
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Diamond */}
                        <Card className="premium-card border-0 overflow-hidden relative">
                            <div className="absolute top-4 right-4">
                                <span className="px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-bold">VIP</span>
                            </div>
                            <CardHeader className="text-center pb-2 pt-8">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center mb-4 shadow-lg shadow-violet-500/30">
                                    <Gem className="w-8 h-8 text-white" />
                                </div>
                                <CardTitle className="text-2xl text-slate-800">Diamond</CardTitle>
                                <p className="text-slate-500 text-sm">เข้าถึงทุกอย่างไม่จำกัด</p>
                            </CardHeader>
                            <CardContent className="space-y-6 pb-8">
                                <div className="text-center">
                                    <span className="text-sm text-slate-400 line-through">฿4,990</span>
                                    <div>
                                        <span className="text-5xl font-black text-violet-600">฿2,990</span>
                                        <span className="text-slate-500">/ตลอดชีพ</span>
                                    </div>
                                </div>
                                <ul className="space-y-3">
                                    {['ทุกอย่างใน Member', 'คอร์ส Diamond Exclusive', 'Private Community', '1-on-1 Coaching', 'Early Access ฟีเจอร์ใหม่'].map((item, i) => (
                                        <li key={i} className="flex items-center gap-3 text-slate-600">
                                            <CheckCircle2 className="w-5 h-5 text-violet-500 flex-shrink-0" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <Button asChild variant="outline" className="w-full rounded-xl py-6 border-2 border-violet-200 hover:bg-violet-50 text-violet-600">
                                    <Link href="/payment?package=diamond">
                                        สมัคร Diamond
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Trust Badges */}
                    <div className="flex flex-wrap justify-center gap-6 mt-16">
                        {[
                            { icon: ShieldCheckIcon, text: 'ชำระเงินปลอดภัย', color: 'emerald' },
                            { icon: CheckCircle2, text: 'เข้าถึงตลอดชีพ', color: 'blue' },
                            { icon: Heart, text: 'Community Support', color: 'rose' },
                        ].map((badge, i) => (
                            <div key={i} className="flex items-center gap-3 px-5 py-3 rounded-2xl luxury-glass">
                                <badge.icon className={`w-5 h-5 text-${badge.color}-500`} />
                                <span className="text-sm font-semibold text-slate-700">{badge.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ==================== INSTRUCTORS SECTION ==================== */}
            <section className="relative py-24 bg-gradient-to-b from-slate-50 to-rose-50/30">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 border border-rose-200 mb-6 shadow-lg shadow-rose-500/10">
                            <GraduationCap className="w-4 h-4 text-rose-500" />
                            <span className="text-sm font-bold text-rose-600">ผู้สอนคุณภาพ</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-6 leading-tight">
                            เรียนกับ<span className="text-luxury-gradient">ผู้เชี่ยวชาญตัวจริง</span>
                        </h2>
                        <p className="text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto">
                            ผู้สอนที่ผ่านการคัดเลือก พร้อมประสบการณ์จริงจากอุตสาหกรรม
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {instructors && instructors.length > 0 ? (
                            instructors.map((instructor) => (
                                <InstructorCard key={instructor.id} instructor={instructor} />
                            ))
                        ) : (
                            [
                                { initial: 'อ.', name: 'อ.สมชาย เทคโนโลยี', title: 'AI & ML Expert', company: 'Ex-Google', gradient: 'from-rose-400 to-pink-500', rating: 4.9, courses: 5, students: 1247 },
                                { initial: 'ดร.', name: 'ดร.วิไล ดิจิทัล', title: 'Business Automation', company: 'Consultant', gradient: 'from-violet-400 to-purple-500', rating: 4.8, courses: 3, students: 856 },
                                { initial: 'K.', name: 'K.นภา โค้ดดิ้ง', title: 'Full-Stack Developer', company: 'Tech Lead', gradient: 'from-cyan-400 to-blue-500', rating: 4.9, courses: 4, students: 623 }
                            ].map((instructor, i) => (
                                <Card key={i} className="premium-card border-0 overflow-hidden">
                                    <CardContent className="p-6 text-center">
                                        <div className="relative mb-4">
                                            <div className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br ${instructor.gradient} flex items-center justify-center shadow-lg`}>
                                                <span className="text-3xl font-bold text-white">{instructor.initial}</span>
                                            </div>
                                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1">
                                                <Star className="w-3 h-3 fill-amber-500" /> {instructor.rating}
                                            </div>
                                        </div>
                                        <h3 className="text-xl font-bold text-slate-800 mb-1">{instructor.name}</h3>
                                        <p className="text-rose-500 text-sm font-medium mb-1">{instructor.title}</p>
                                        <p className="text-slate-400 text-xs mb-4">{instructor.company}</p>
                                        <div className="flex items-center justify-center gap-6 text-sm text-slate-600 pt-4 border-t border-slate-100">
                                            <span className="flex items-center gap-1.5">
                                                <BookOpen className="w-4 h-4 text-slate-400" />
                                                <span className="font-semibold">{instructor.courses}</span> คอร์ส
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <Users className="w-4 h-4 text-slate-400" />
                                                <span className="font-semibold">{instructor.students.toLocaleString()}</span> คน
                                            </span>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>

                    <div className="text-center mt-12">
                        <p className="text-slate-500 mb-4">มีความเชี่ยวชาญอยากแบ่งปัน?</p>
                        <Link
                            href="/dashboard/become-instructor"
                            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 bg-[length:200%_100%] text-white font-bold shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-105 animate-gradient-shift transition-all duration-300 overflow-hidden"
                        >
                            <span className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            <GraduationCap className="relative w-5 h-5 group-hover:rotate-[-12deg] group-hover:scale-110 transition-transform" />
                            <span className="relative">สมัครเป็นผู้สอน</span>
                            <ArrowRight className="relative w-5 h-5 group-hover:translate-x-2 transition-transform" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* ==================== FEATURES SECTION ==================== */}
            <section className="relative py-24 bg-white">
                <div className="container mx-auto px-4">
                    <div className="text-center mb-12">
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rose-100 via-pink-100 to-rose-100 border border-rose-200 mb-6 shadow-lg shadow-rose-500/10">
                            <Sparkles className="w-4 h-4 text-rose-500" />
                            <span className="text-sm font-bold text-rose-600">มากกว่าคอร์สเรียน</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-800 mb-6 leading-tight">
                            แพลตฟอร์ม<span className="text-luxury-gradient">ครบวงจร</span>
                        </h2>
                        <p className="text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto">
                            ไม่ใช่แค่คอร์สเรียน เรามี Content, Tools และ Rewards ให้คุณเติบโตไปด้วยกัน
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Articles */}
                        <Card className="premium-card border-0 overflow-hidden group">
                            <CardContent className="p-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                                    <FileText className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">บทความ & Tutorial</h3>
                                <p className="text-slate-500 mb-4">อ่านบทความ Tutorial และ Case Study จากผู้เชี่ยวชาญ</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    <span className="px-2 py-1 rounded-lg bg-violet-50 text-violet-700 text-xs font-medium">AI Tips</span>
                                    <span className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-medium">Case Study</span>
                                </div>
                                <Link
                                    href="/store/articles"
                                    className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-300 text-slate-700 font-medium transition-all duration-200"
                                >
                                    อ่านบทความ <ArrowRight className="w-4 h-4" />
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Rewards */}
                        <Card className="premium-card border-2 border-amber-200 overflow-hidden group">
                            <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-center py-1.5 text-xs font-bold">
                                Gamification
                            </div>
                            <CardContent className="p-6 pt-10">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                                    <Award className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">ระบบสะสมแต้ม</h3>
                                <p className="text-slate-500 mb-4">สะสมแต้มจากทุกกิจกรรม แลกคอนเทนต์พรีเมียม</p>
                                <div className="space-y-2 text-sm mb-4">
                                    <div className="flex justify-between"><span className="text-slate-600">เรียนจบบทเรียน</span><span className="font-bold text-amber-600">+10 แต้ม</span></div>
                                    <div className="flex justify-between"><span className="text-slate-600">เขียนรีวิว</span><span className="font-bold text-amber-600">+50 แต้ม</span></div>
                                </div>
                                <Link
                                    href={user ? "/dashboard/wallet" : "/login"}
                                    className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-amber-200 bg-white hover:bg-amber-50 hover:border-amber-400 text-slate-700 font-medium transition-all duration-200"
                                >
                                    {user ? "ดูแต้มของฉัน" : "สมัครเพื่อสะสม"} <ArrowRight className="w-4 h-4" />
                                </Link>
                            </CardContent>
                        </Card>

                        {/* Programs */}
                        <Card className="premium-card border-0 overflow-hidden group">
                            <CardContent className="p-6">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform">
                                    <Package className="w-7 h-7 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">Programs & Tools</h3>
                                <p className="text-slate-500 mb-4">เครื่องมือ Automation และ AI ที่ช่วยทำงานได้เร็วขึ้น</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    <span className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-medium">Bot</span>
                                    <span className="px-2 py-1 rounded-lg bg-violet-50 text-violet-700 text-xs font-medium">AI Writer</span>
                                </div>
                                <Link
                                    href="/dashboard/programs"
                                    className="relative z-10 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border-2 border-blue-200 bg-white hover:bg-blue-50 hover:border-blue-400 text-slate-700 font-medium transition-all duration-200"
                                >
                                    ดู Tools ทั้งหมด <ArrowRight className="w-4 h-4" />
                                </Link>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </section>

            {/* ==================== FINAL CTA ==================== */}
            <section className="relative py-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-pink-500 to-violet-600" />
                <div className="absolute inset-0 bg-grid-pattern opacity-10" />

                {/* Decorative orbs */}
                <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-white/10 blur-3xl" />

                <div className="relative container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 backdrop-blur-sm mb-8">
                            <Rocket className="w-4 h-4 text-white" />
                            <span className="text-sm font-semibold text-white">เริ่มต้นวันนี้</span>
                        </div>

                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 text-shadow-luxury">
                            พร้อมเปลี่ยนอนาคต<br />ของคุณแล้วหรือยัง?
                        </h2>

                        <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
                            เข้าร่วมกับนักเรียนกว่า {stats.total_students || 13}+ คน ที่กำลังพัฒนาทักษะด้าน AI และ Automation
                        </p>

                        <div className="flex flex-wrap justify-center gap-4">
                            <Button asChild size="lg" className="bg-white text-rose-600 hover:bg-white/90 text-lg px-10 py-7 rounded-2xl font-bold shadow-2xl group">
                                <Link href={user ? "/dashboard" : "/login"}>
                                    <Sparkles className="w-5 h-5 mr-2" />
                                    {user ? "ไปหน้า Dashboard" : "เริ่มเรียนฟรี"}
                                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </Button>
                            <Link
                                href="/courses"
                                className="group relative inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white text-lg font-bold hover:bg-white/20 hover:border-white/50 hover:scale-105 transition-all duration-300 overflow-hidden"
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                                <BookOpen className="relative w-5 h-5 group-hover:scale-110 transition-transform" />
                                <span className="relative">ดูคอร์สทั้งหมด</span>
                                <ArrowRight className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>

                        {/* Trust indicators */}
                        <div className="flex flex-wrap justify-center gap-6 mt-12 text-white/80">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>เข้าถึงคอร์สฟรีทันที</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>ไม่ต้องใช้บัตรเครดิต</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="w-5 h-5" />
                                <span>เข้าถึงตลอดชีพ</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ==================== FOOTER ==================== */}
            <footer className="relative border-t bg-white py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-4 gap-12">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10">
                                    <LogoIcon />
                                </div>
                                <span className="font-black text-2xl text-luxury-gradient">UPIN LAB</span>
                            </div>
                            <p className="text-slate-500 mb-4">
                                ห้องทดลองความรู้ + AI + Automation<br />
                                สร้างอนาคตด้วยเทคโนโลยี
                            </p>
                            <div className="flex gap-3">
                                <a href="#" className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors">
                                    <MessageCircle className="w-4 h-4" />
                                </a>
                                <a href="#" className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors">
                                    <Mail className="w-4 h-4" />
                                </a>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 mb-4">เมนู</h3>
                            <ul className="space-y-3 text-slate-500">
                                <li><Link href="/courses" className="hover:text-rose-500 transition-colors">คอร์สเรียน</Link></li>
                                <li><Link href="/pricing" className="hover:text-rose-500 transition-colors">แพ็คเกจ</Link></li>
                                <li><Link href="/store/articles" className="hover:text-rose-500 transition-colors">บทความ</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 mb-4">ช่วยเหลือ</h3>
                            <ul className="space-y-3 text-slate-500">
                                <li><Link href="#" className="hover:text-rose-500 transition-colors">คำถามที่พบบ่อย</Link></li>
                                <li><Link href="#" className="hover:text-rose-500 transition-colors">ติดต่อเรา</Link></li>
                                <li><Link href="#" className="hover:text-rose-500 transition-colors">นโยบายความเป็นส่วนตัว</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 mb-4">ติดต่อ</h3>
                            <ul className="space-y-3 text-slate-500">
                                <li className="flex items-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    support@upinlab.com
                                </li>
                                <li className="flex items-center gap-2">
                                    <MessageCircle className="w-4 h-4" />
                                    Line: @upinlab
                                </li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400">
                        <p>© 2026 UPIN LAB. All rights reserved.</p>
                        <p className="flex items-center gap-1">
                            Made with <Heart className="w-4 h-4 text-rose-500 fill-rose-500" /> in Thailand
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    )
}
