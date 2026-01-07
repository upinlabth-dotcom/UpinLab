import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
    LayoutDashboard, BookOpen, CreditCard, Plus,
    BarChart3, Settings, ArrowLeft, GraduationCap,
    Zap, Star, TrendingUp
} from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'

export default async function InstructorLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Check if user is instructor
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) {
        redirect('/dashboard/become-instructor')
    }

    // Get profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    // Get payout info
    const { data: payoutInfo } = await supabase
        .from('instructor_payout_info')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single()

    // Get pending payout request
    const { data: pendingPayout } = await supabase
        .from('instructor_payout_info')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .single()

    // Get course stats (use instructorProfile.id, not user.id)
    const { count: totalCourses } = await supabase
        .from('courses')
        .select('*', { count: 'exact', head: true })
        .eq('instructor_id', instructorProfile.id)

    const { count: publishedCourses } = await supabase
        .from('courses')
        .select('*', { count: 'exact', head: true })
        .eq('instructor_id', instructorProfile.id)
        .eq('status', 'published')

    const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url
    const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Instructor'
    const initials = fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

    const navItems = [
        { href: '/dashboard/instructor', icon: LayoutDashboard, label: 'ภาพรวม' },
        { href: '/dashboard/instructor/courses', icon: BookOpen, label: 'คอร์สของฉัน' },
        { href: '/dashboard/instructor/analytics', icon: BarChart3, label: 'สถิติ' },
        { href: '/dashboard/instructor/payout', icon: CreditCard, label: 'บัญชีรับเงิน' },
    ]

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Top Header */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
                <div className="flex h-16 items-center justify-between px-4 md:px-6">
                    {/* Left - Logo & Title */}
                    <div className="flex items-center gap-4">
                        <Link href="/dashboard" className="flex items-center gap-2 text-white/60 hover:text-white transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                            <span className="hidden sm:inline text-sm">กลับ</span>
                        </Link>
                        <div className="h-6 w-px bg-white/20" />
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                <GraduationCap className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-bold text-white">Instructor Studio</span>
                        </div>
                    </div>

                    {/* Right - Profile */}
                    <div className="flex items-center gap-4">
                        <Button asChild size="sm" className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white rounded-xl gap-2">
                            <Link href="/dashboard/instructor/courses/new">
                                <Plus className="w-4 h-4" />
                                <span className="hidden sm:inline">สร้างคอร์สใหม่</span>
                            </Link>
                        </Button>
                        <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 ring-2 ring-violet-500/50">
                                <AvatarImage src={avatarUrl} alt={fullName} />
                                <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white text-sm font-bold">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="hidden md:block">
                                <p className="text-sm font-medium text-white">{fullName}</p>
                                <p className="text-xs text-white/50">Instructor</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside className="hidden md:flex w-64 flex-col border-r border-white/10 min-h-[calc(100vh-64px)]">
                    {/* Stats Summary */}
                    <div className="p-4 border-b border-white/10">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-2xl font-bold text-white">{totalCourses || 0}</p>
                                <p className="text-xs text-white/50">คอร์สทั้งหมด</p>
                            </div>
                            <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                                <p className="text-2xl font-bold text-emerald-400">{publishedCourses || 0}</p>
                                <p className="text-xs text-white/50">เผยแพร่แล้ว</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-3 space-y-1">
                        {navItems.map((item) => (
                            <Link key={item.href} href={item.href}>
                                <Button
                                    variant="ghost"
                                    className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 gap-3 h-11 rounded-xl transition-all duration-200"
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="text-sm font-medium">{item.label}</span>
                                </Button>
                            </Link>
                        ))}
                    </nav>

                    {/* Bank Account Status */}
                    <div className="p-4 border-t border-white/10">
                        <div className="p-4 rounded-xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10">
                            <div className="flex items-center gap-2 mb-3">
                                <CreditCard className="w-4 h-4 text-white/50" />
                                <span className="text-sm font-medium text-white/70">บัญชีรับเงิน</span>
                            </div>
                            {payoutInfo ? (
                                <div className="space-y-2">
                                    <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                        ใช้งานได้
                                    </Badge>
                                    <p className="text-xs text-white/50 truncate">
                                        {payoutInfo.bank_name} - {payoutInfo.account_number.slice(-4).padStart(payoutInfo.account_number.length, '*')}
                                    </p>
                                </div>
                            ) : pendingPayout ? (
                                <div className="space-y-2">
                                    <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                                        รอการอนุมัติ
                                    </Badge>
                                    <p className="text-xs text-white/50">กำลังตรวจสอบบัญชี</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                                        ยังไม่ได้ตั้งค่า
                                    </Badge>
                                    <Link href="/dashboard/instructor/payout" className="text-xs text-violet-400 hover:underline block">
                                        เพิ่มบัญชีรับเงิน →
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-h-[calc(100vh-64px)] overflow-auto">
                    {/* Mobile Navigation */}
                    <div className="md:hidden sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-4 py-2">
                        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                            {navItems.map((item) => (
                                <Link key={item.href} href={item.href}>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-white/70 hover:text-white hover:bg-white/10 gap-2 rounded-xl whitespace-nowrap"
                                    >
                                        <item.icon className="w-4 h-4" />
                                        {item.label}
                                    </Button>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="p-4 md:p-6">
                        {children}
                    </div>
                </main>
            </div>
            <Toaster richColors position="top-center" />
        </div>
    )
}
