import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { BookOpen, Package, Crown, ArrowRight, Sparkles, Zap, Play, FileText, Lock, ChevronRight } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import WalletBalance from "@/components/wallet/WalletBalance"
import { Suspense } from "react"
import SlipSuccessToast from "@/components/dashboard/SlipSuccessToast"
import { StatCard, QuickActions } from "@/components/dashboard/StatCard"
import { UpgradeBanner } from "@/components/dashboard/UpgradeBanner"
import { cn } from "@/lib/utils"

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

export default async function DashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    const userRole = profile?.role || 'guest'

    const { data: courses } = await supabase
        .from('courses')
        .select('id, title, is_free, required_role, cover_image')

    const accessibleCourses = courses?.filter(course =>
        course.is_free || hasAccess(userRole, course.required_role || 'member')
    ) || []

    const { data: programs } = await supabase
        .from('programs')
        .select('id, name, required_role, icon')

    const accessiblePrograms = programs?.filter(program =>
        hasAccess(userRole, program.required_role || 'diamond')
    ) || []

    // Fetch user's pending orders
    const { data: pendingOrders } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .not('submitted_at', 'is', null)
        .order('submitted_at', { ascending: false })
        .limit(5)

    // Fetch wallet data
    const { data: wallet } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .single()

    // Check if user is an instructor
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    const isInstructor = !!instructorProfile

    // Referral stats
    const { count: referralCount } = await supabase
        .from('referrals')
        .select('*', { count: 'exact', head: true })
        .eq('referrer_id', user.id)

    const totalCourses = courses?.length || 0
    const totalPrograms = programs?.length || 0
    const userName = profile?.full_name || user.email?.split('@')[0] || 'User'

    // Quick Actions config
    const quickActions = [
        { icon: 'book-open' as const, label: 'คอร์สเรียน', href: '/dashboard/courses', color: 'cyan' as const },
        { icon: 'package' as const, label: 'โปรแกรม', href: '/dashboard/programs', color: 'violet' as const },
        { icon: 'wallet' as const, label: 'กระเป๋าเงิน', href: '/dashboard/wallet', color: 'emerald' as const },
        { icon: 'users' as const, label: 'ชวนเพื่อน', href: '/dashboard/referral', color: 'rose' as const },
        { icon: 'user' as const, label: 'โปรไฟล์', href: '/dashboard/profile', color: 'amber' as const },
    ]

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Toast for slip submission success */}
            <Suspense fallback={null}>
                <SlipSuccessToast />
            </Suspense>

            {/* Welcome Section */}
            <div className="animate-slide-down">
                <div className="mb-1">
                    <span className="text-sm text-slate-500">ยินดีต้อนรับกลับ</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-800">
                    สวัสดี, {userName}! <span className="inline-block animate-wave">👋</span>
                </h1>
                <p className="text-slate-500 mt-1">
                    พร้อมเรียนรู้สิ่งใหม่ๆ กับ UPIN LAB แล้วหรือยัง?
                </p>
            </div>

            {/* Pending Orders Alert */}
            {pendingOrders && pendingOrders.filter(o => o.status === 'pending').length > 0 && (
                <div className="flex flex-wrap gap-2 animate-slide-up">
                    {pendingOrders.filter(o => o.status === 'pending').slice(0, 3).map((order) => {
                        const pkg = order.package_type === 'diamond' ? 'Diamond' : order.package_type === 'member' ? 'Member' : 'Course'
                        return (
                            <div key={order.id} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-sm">
                                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                                <span className="text-amber-700 font-medium">รอตรวจสอบ</span>
                                <span className="text-amber-600">#{order.id.slice(0, 6).toUpperCase()}</span>
                                <span className="text-xs px-1.5 py-0.5 rounded bg-amber-200 text-amber-700">{pkg}</span>
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up delay-100">
                <StatCard
                    icon="book-open"
                    label="คอร์สที่เข้าถึงได้"
                    value={accessibleCourses.length}
                    maxValue={totalCourses}
                    href="/dashboard/courses"
                    color="cyan"
                />
                <StatCard
                    icon="package"
                    label="Programs"
                    value={accessiblePrograms.length}
                    maxValue={totalPrograms}
                    href="/dashboard/programs"
                    color="violet"
                />
                <StatCard
                    icon="wallet"
                    label="Coins"
                    value={wallet?.balance || 0}
                    suffix="coins"
                    href="/dashboard/wallet"
                    color="emerald"
                />
                <StatCard
                    icon="users"
                    label="คนที่แนะนำ"
                    value={referralCount || 0}
                    suffix="คน"
                    href="/dashboard/referral"
                    color="rose"
                />
            </div>

            {/* Instructor Banner */}
            {isInstructor && (
                <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 animate-slide-up delay-200">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="relative flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                                <Play className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <p className="font-semibold text-white">Instructor Studio</p>
                                <p className="text-white/70 text-sm">สร้างและจัดการคอร์สของคุณ</p>
                            </div>
                        </div>
                        <Button asChild className="bg-white text-violet-600 hover:bg-white/90 rounded-xl shadow-lg">
                            <Link href="/dashboard/instructor">
                                เข้าสู่ Studio
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </Button>
                    </div>
                </div>
            )}

            {/* Upgrade Banner */}
            <div className="animate-slide-up delay-300">
                <UpgradeBanner userRole={userRole} variant="compact" />
            </div>

            {/* Quick Actions */}
            <div className="animate-slide-up delay-400">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-slate-800">ทางลัด</h2>
                </div>
                <QuickActions actions={quickActions} />
            </div>

            {/* Wallet Summary */}
            <div className="animate-slide-up delay-500">
                <WalletBalance wallet={wallet} compact />
            </div>

            {/* Featured Content */}
            <div className="grid md:grid-cols-2 gap-4 animate-slide-up delay-600">
                {/* Courses Card */}
                <Link href="/dashboard/courses" className="group">
                    <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-cyan-50 to-blue-50 border border-cyan-100 hover:shadow-lg hover:border-cyan-200 transition-all duration-300">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:scale-110 transition-transform">
                                <BookOpen className="w-7 h-7 text-white" />
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-cyan-500 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">คอร์สเรียน</h3>
                        <p className="text-sm text-slate-500 mb-4">เรียนรู้ทักษะใหม่กับคอร์สคุณภาพ</p>

                        {/* Course preview */}
                        <div className="flex items-center gap-2">
                            {accessibleCourses.slice(0, 3).map((_, i) => (
                                <div key={i} className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-400 border-2 border-white shadow" />
                            ))}
                            {accessibleCourses.length > 3 && (
                                <div className="w-8 h-8 rounded-lg bg-slate-200 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-600 shadow">
                                    +{accessibleCourses.length - 3}
                                </div>
                            )}
                            {accessibleCourses.length === 0 && (
                                <span className="text-sm text-slate-400">ยังไม่มีคอร์ส</span>
                            )}
                        </div>
                    </div>
                </Link>

                {/* Programs Card */}
                <Link href="/dashboard/programs" className="group">
                    <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 hover:shadow-lg hover:border-violet-200 transition-all duration-300">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg shadow-violet-500/25 group-hover:scale-110 transition-transform">
                                <Package className="w-7 h-7 text-white" />
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-1">Programs & Tools</h3>
                        <p className="text-sm text-slate-500 mb-4">เครื่องมือสำหรับ Automation & AI</p>

                        {/* Programs preview */}
                        <div className="flex items-center gap-2">
                            {accessiblePrograms.length > 0 ? (
                                <>
                                    {accessiblePrograms.slice(0, 3).map((program, i) => (
                                        <div key={program.id} className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-400 to-purple-400 border-2 border-white flex items-center justify-center text-sm shadow">
                                            {program.icon || '📦'}
                                        </div>
                                    ))}
                                    {accessiblePrograms.length > 3 && (
                                        <div className="w-8 h-8 rounded-lg bg-slate-200 border-2 border-white flex items-center justify-center text-xs font-bold text-slate-600 shadow">
                                            +{accessiblePrograms.length - 3}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="flex items-center gap-2 text-violet-600">
                                    <Lock className="w-4 h-4" />
                                    <span className="text-sm font-medium">อัพเกรดเพื่อปลดล็อก</span>
                                </div>
                            )}
                        </div>
                    </div>
                </Link>
            </div>

            {/* Admin Control Panel */}
            {(userRole === 'admin' || userRole === 'super_admin') && (
                <div className="animate-slide-up delay-700">
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6">
                        {/* Background decorations */}
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-rose-500/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-indigo-500/10 to-rose-500/10 rounded-full blur-3xl" />
                        </div>

                        <div className="relative z-10">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                        <Zap className="w-7 h-7 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white">แผงควบคุม Admin</h3>
                                        <p className="text-indigo-300 text-sm">จัดการระบบและข้อมูลทั้งหมด</p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-xs font-bold shadow-lg">
                                    {userRole === 'super_admin' ? 'Super Admin' : 'Admin'}
                                </span>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-4 gap-3 mb-6">
                                <div className="bg-white/5 backdrop-blur rounded-xl p-3 text-center border border-white/10">
                                    <p className="text-2xl font-bold text-white">{totalCourses}</p>
                                    <p className="text-xs text-indigo-300">คอร์ส</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur rounded-xl p-3 text-center border border-white/10">
                                    <p className="text-2xl font-bold text-white">{totalPrograms}</p>
                                    <p className="text-xs text-indigo-300">โปรแกรม</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur rounded-xl p-3 text-center border border-white/10">
                                    <p className="text-2xl font-bold text-emerald-400">{accessibleCourses.length}</p>
                                    <p className="text-xs text-indigo-300">เข้าถึงได้</p>
                                </div>
                                <div className="bg-white/5 backdrop-blur rounded-xl p-3 text-center border border-white/10">
                                    <p className="text-2xl font-bold text-amber-400">{referralCount || 0}</p>
                                    <p className="text-xs text-indigo-300">แนะนำ</p>
                                </div>
                            </div>

                            {/* Action Button */}
                            <Link href="/admin" className="group block">
                                <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 transition-all shadow-lg shadow-indigo-500/25">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                                            <Crown className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-white">เข้าสู่แผงควบคุม</p>
                                            <p className="text-xs text-indigo-200">จัดการคำสั่งซื้อ, ผู้ใช้, คอร์ส และอื่นๆ</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="w-6 h-6 text-white group-hover:translate-x-2 transition-transform" />
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
