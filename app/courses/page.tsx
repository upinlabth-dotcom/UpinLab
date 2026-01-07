import { createClient } from '@/lib/supabase/server'
import { CourseCard } from '@/components/CourseCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { BookOpen, Sparkles, ArrowRight, Zap, ChevronDown, User, LayoutDashboard, LogOut, Crown, Search, Filter, Star, TrendingUp } from 'lucide-react'
import { logout } from '@/app/dashboard/actions'
import { GradientOrb, SparkleStars } from '@/components/svg/DecorativeElements'
import { LogoIcon } from '@/components/svg/LuxuryIcons'

export default async function CoursesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let profile = null
    if (user) {
        const { data } = await supabase
            .from('profiles')
            .select('role, avatar_url, full_name')
            .eq('id', user.id)
            .single()
        profile = data
    }

    const isLoggedIn = !!user
    const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url
    const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
    const initials = fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
    const userRole = profile?.role || 'guest'

    const { data: courses, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })

    const totalCourses = courses?.length || 0
    const freeCourses = courses?.filter(c => c.is_free).length || 0

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/30 via-white to-pink-50/20 flex flex-col overflow-hidden">
            {/* Luxury Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <GradientOrb className="w-[500px] h-[500px] -top-40 -right-40" color="rose" />
                <GradientOrb className="w-[400px] h-[400px] bottom-20 -left-40" color="violet" />
                <div className="absolute top-40 right-20 w-32 h-32 opacity-20">
                    <SparkleStars />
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
                        <Link href="/courses" className="text-rose-500 font-semibold">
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
                        {isLoggedIn ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-12 gap-2 rounded-xl hover:bg-rose-50 pr-4 pl-2">
                                        <Avatar className="h-9 w-9 ring-2 ring-rose-500/30">
                                            <AvatarImage src={avatarUrl} alt={fullName} />
                                            <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white text-sm font-bold">
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">
                                            {fullName}
                                        </span>
                                        <ChevronDown className="w-4 h-4 text-slate-400" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56 p-2 rounded-xl" align="end">
                                    <div className="px-3 py-2 mb-1">
                                        <p className="text-sm font-semibold text-slate-800">{fullName}</p>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                                                userRole === 'diamond' ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white' :
                                                userRole === 'member' ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white' :
                                                userRole === 'admin' || userRole === 'super_admin' ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white' :
                                                'bg-slate-100 text-slate-600'
                                            }`}>
                                                {userRole === 'diamond' ? 'Diamond' :
                                                 userRole === 'member' ? 'Member' :
                                                 userRole === 'admin' ? 'Admin' :
                                                 userRole === 'super_admin' ? 'Super Admin' :
                                                 'Guest'}
                                            </span>
                                        </div>
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                        <Link href="/dashboard" className="flex items-center gap-2 py-2">
                                            <LayoutDashboard className="w-4 h-4" />
                                            <span>Dashboard</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                        <Link href="/dashboard/profile" className="flex items-center gap-2 py-2">
                                            <User className="w-4 h-4" />
                                            <span>โปรไฟล์</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    {userRole === 'guest' && (
                                        <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-rose-600 focus:text-rose-600">
                                            <Link href="/pricing" className="flex items-center gap-2 py-2">
                                                <Crown className="w-4 h-4" />
                                                <span>อัพเกรดแพ็คเกจ</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator />
                                    <form action={logout}>
                                        <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                                            <button type="submit" className="w-full flex items-center gap-2 py-2">
                                                <LogOut className="w-4 h-4" />
                                                <span>ออกจากระบบ</span>
                                            </button>
                                        </DropdownMenuItem>
                                    </form>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Button asChild className="btn-luxury text-white px-6 py-5 rounded-xl font-semibold">
                                <Link href="/login">
                                    <Sparkles className="w-4 h-4 mr-2" />
                                    เข้าสู่ระบบ
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            </nav>

            <main className="relative container mx-auto px-4 py-12 flex-1">
                {/* Header Section */}
                <div className="text-center mb-16 animate-slide-up">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-100 to-pink-100 border border-rose-200 mb-6">
                        <BookOpen className="w-4 h-4 text-rose-500" />
                        <span className="text-sm font-semibold text-rose-700">คอร์สเรียนทั้งหมด</span>
                    </div>

                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-800 mb-4 text-shadow-luxury">
                        เลือก<span className="text-luxury-gradient">คอร์สเรียน</span>ที่ใช่
                    </h1>
                    <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-8">
                        เริ่มต้นเรียนรู้ทักษะใหม่ๆ กับคอร์สคุณภาพจาก UPIN LAB
                    </p>

                    {/* Stats */}
                    <div className="flex flex-wrap justify-center gap-4">
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full luxury-glass">
                            <BookOpen className="w-4 h-4 text-rose-500" />
                            <span className="font-semibold text-slate-700">{totalCourses} คอร์ส</span>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 rounded-full luxury-glass">
                            <Star className="w-4 h-4 text-emerald-500" />
                            <span className="font-semibold text-slate-700">{freeCourses} คอร์สฟรี</span>
                        </div>
                    </div>
                </div>

                {/* Filters - Simplified */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8 animate-slide-up delay-100">
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500">เรียงตาม:</span>
                        <div className="flex gap-2">
                            <button className="px-4 py-2 rounded-xl bg-rose-500 text-white text-sm font-medium">
                                ล่าสุด
                            </button>
                            <button className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition-colors">
                                ยอดนิยม
                            </button>
                            <button className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-sm font-medium transition-colors">
                                ฟรี
                            </button>
                        </div>
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="p-6 premium-card bg-red-50/80 text-red-600 rounded-2xl mb-8 text-center animate-scale-fade">
                        <p className="font-medium">เกิดข้อผิดพลาดในการโหลดคอร์ส</p>
                        <p className="text-sm mt-1 opacity-75">{error.message}</p>
                    </div>
                )}

                {/* Courses Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {courses?.map((course, i) => (
                        <div key={course.id} className={`animate-slide-up delay-${Math.min((i + 1) * 100, 800)}`}>
                            <CourseCard course={course} />
                        </div>
                    ))}
                </div>

                {/* Empty State */}
                {(!courses || courses.length === 0) && !error && (
                    <div className="text-center py-20 premium-card rounded-3xl animate-scale-fade">
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-rose-100 to-pink-100 flex items-center justify-center mx-auto mb-6">
                            <Sparkles className="w-12 h-12 text-rose-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-800 mb-2">ยังไม่มีคอร์สในขณะนี้</h3>
                        <p className="text-slate-500 mb-8 max-w-md mx-auto">
                            เรากำลังเตรียมคอร์สคุณภาพสำหรับคุณ กรุณากลับมาใหม่ภายหลัง
                        </p>
                        <Button asChild className="btn-luxury text-white rounded-xl group">
                            <Link href="/">
                                กลับหน้าแรก
                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </Button>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="relative border-t bg-white/80 backdrop-blur-sm py-8">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-slate-400">
                        <p>© 2026 UPIN LAB. All rights reserved.</p>
                        <div className="flex items-center gap-6 text-sm">
                            <Link href="/pricing" className="hover:text-rose-500 transition-colors">แพ็คเกจ</Link>
                            <Link href="/store/articles" className="hover:text-rose-500 transition-colors">บทความ</Link>
                            <Link href="/" className="hover:text-rose-500 transition-colors">หน้าแรก</Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}
