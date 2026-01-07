import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { CourseCard } from '@/components/CourseCard'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { BookOpen, Lock, Crown, Sparkles, ArrowRight, Search } from 'lucide-react'
import { UpgradeBanner } from '@/components/dashboard/UpgradeBanner'

// Role hierarchy for access control
const ROLE_HIERARCHY: Record<string, number> = {
    'guest': 0,
    'member': 1,
    'diamond': 2,
    'admin': 3,
    'super_admin': 4,
}

function hasAccess(userRole: string, requiredRole: string): boolean {
    const userLevel = ROLE_HIERARCHY[userRole] || 0
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0
    return userLevel >= requiredLevel
}

const roleConfig: Record<string, { label: string; color: string; bgColor: string }> = {
    guest: { label: 'Guest', color: 'text-slate-600', bgColor: 'bg-slate-100' },
    member: { label: 'Member', color: 'text-amber-600', bgColor: 'bg-gradient-to-r from-amber-100 to-orange-100' },
    diamond: { label: 'Diamond', color: 'text-cyan-600', bgColor: 'bg-gradient-to-r from-cyan-100 to-blue-100' },
    admin: { label: 'Admin', color: 'text-rose-600', bgColor: 'bg-gradient-to-r from-rose-100 to-pink-100' },
    super_admin: { label: 'Super Admin', color: 'text-violet-600', bgColor: 'bg-gradient-to-r from-violet-100 to-purple-100' },
}

export default async function DashboardCoursesPage() {
    const supabase = await createClient()

    // Auth Guard
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Get user profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    const userRole = profile?.role || 'guest'
    const roleInfo = roleConfig[userRole] || roleConfig.guest

    // Fetch all courses
    const { data: courses, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })

    // Filter courses based on user role
    const accessibleCourses = courses?.filter(course => {
        // Free courses are accessible to everyone
        if (course.is_free) return true
        // Check role access
        return hasAccess(userRole, course.required_role || 'member')
    }) || []

    const lockedCourses = courses?.filter(course => {
        if (course.is_free) return false
        return !hasAccess(userRole, course.required_role || 'member')
    }) || []

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="animate-slide-down">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
                                <BookOpen className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">คอร์สเรียน</h1>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-slate-500">สถานะบัญชี:</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleInfo.bgColor} ${roleInfo.color}`}>
                                {roleInfo.label}
                            </span>
                            <span className="text-slate-400">|</span>
                            <span className="text-slate-500">
                                เข้าถึงได้ <span className="font-semibold text-cyan-600">{accessibleCourses.length}</span> คอร์ส
                            </span>
                        </div>
                    </div>
                    <Link
                        href="/courses"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                    >
                        <Search className="w-4 h-4" />
                        ดูคอร์สทั้งหมด
                    </Link>
                </div>
            </div>

            {/* Upgrade Banner */}
            {(userRole === 'guest' || userRole === 'member') && (
                <div className="animate-slide-up delay-100">
                    <UpgradeBanner userRole={userRole} variant="compact" />
                </div>
            )}

            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 animate-slide-up">
                    <p className="font-medium">เกิดข้อผิดพลาดในการโหลดคอร์ส</p>
                    <p className="text-sm mt-1">{error.message}</p>
                </div>
            )}

            {/* Accessible Courses */}
            {accessibleCourses.length > 0 && (
                <div className="animate-slide-up delay-200">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">คอร์สที่เข้าถึงได้</h2>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-xs font-medium">
                            {accessibleCourses.length} คอร์ส
                        </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {accessibleCourses.map((course, i) => (
                            <div key={course.id} className="animate-slide-up" style={{ animationDelay: `${200 + i * 50}ms` }}>
                                <CourseCard course={course} isEnrolled={true} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Locked Courses */}
            {lockedCourses.length > 0 && (
                <div className="animate-slide-up delay-400">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">คอร์สที่ต้องอัพเกรด</h2>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 text-xs font-medium">
                            {lockedCourses.length} คอร์ส
                        </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                        {lockedCourses.map((course, i) => (
                            <div key={course.id} className="animate-slide-up" style={{ animationDelay: `${400 + i * 50}ms` }}>
                                <div className="relative">
                                    <CourseCard course={course} isEnrolled={false} />
                                    {/* Lock overlay */}
                                    <div className="absolute inset-0 bg-slate-900/5 backdrop-blur-[1px] rounded-2xl flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                        <Link
                                            href="/pricing"
                                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                                        >
                                            <Crown className="w-4 h-4" />
                                            อัพเกรดเพื่อปลดล็อก
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {(!courses || courses.length === 0) && !error && (
                <div className="text-center py-16 animate-slide-up delay-200">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                        <BookOpen className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">ยังไม่มีคอร์สในขณะนี้</h3>
                    <p className="text-slate-500 mb-6">โปรดเข้ามาเช็คใหม่ภายหลัง</p>
                    <Link
                        href="/courses"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                    >
                        สำรวจคอร์สทั้งหมด
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}
        </div>
    )
}
