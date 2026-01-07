import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut, User, BookOpen, Package, Home, Crown, Settings, Sparkles, ChevronDown, Zap, GraduationCap, Clock, Wallet, Users } from 'lucide-react'
import { logout } from './actions'
import NavWallet from '@/components/wallet/NavWallet'
import AnnouncementModal from '@/components/AnnouncementModal'
import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar'
import { GradientOrb } from '@/components/svg/DecorativeElements'
import { NotificationBell } from '@/components/notifications/NotificationBell'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    const [{ data: profile }, { data: instructorProfile }, { data: pendingApplication }, { data: wallet }, { data: notifications }, { count: unreadCount }] = await Promise.all([
        supabase
            .from('profiles')
            .select('role, avatar_url, full_name')
            .eq('id', user.id)
            .single(),
        supabase
            .from('instructor_profiles')
            .select('id, status')
            .eq('user_id', user.id)
            .single(),
        supabase
            .from('instructor_applications')
            .select('id, status')
            .eq('user_id', user.id)
            .in('status', ['pending', 'under_review'])
            .single(),
        supabase
            .from('wallets')
            .select('balance')
            .eq('user_id', user.id)
            .single(),
        supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(10),
        supabase
            .from('notifications')
            .select('*', { count: 'exact', head: true })
            .eq('user_id', user.id)
            .eq('is_read', false)
    ])

    const walletBalance = wallet?.balance ?? 0

    const userRole = profile?.role || 'guest'
    const isInstructor = !!instructorProfile
    const hasPendingApplication = !!pendingApplication
    const isAdmin = userRole === 'admin' || userRole === 'super_admin'
    const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url
    const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
    const initials = fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

    const roleConfig: Record<string, { color: string, gradient: string, label: string, icon: string }> = {
        'guest': { color: 'bg-slate-500', gradient: 'from-slate-500 to-slate-600', label: 'Guest', icon: '👤' },
        'member': { color: 'bg-amber-500', gradient: 'from-amber-500 to-orange-500', label: 'Member', icon: '⭐' },
        'diamond': { color: 'bg-cyan-500', gradient: 'from-cyan-500 to-blue-500', label: 'Diamond', icon: '💎' },
        'admin': { color: 'bg-rose-500', gradient: 'from-rose-500 to-pink-500', label: 'Admin', icon: '🔧' },
        'super_admin': { color: 'bg-rose-500', gradient: 'from-rose-500 to-pink-500', label: 'Super Admin', icon: '👑' },
    }

    const currentRole = roleConfig[userRole] || roleConfig['guest']

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/30 via-white to-pink-50/20">
            {/* Background Decorations */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <GradientOrb className="w-[600px] h-[600px] -top-60 -right-60 opacity-30" color="rose" />
                <GradientOrb className="w-[400px] h-[400px] bottom-40 -left-40 opacity-20" color="violet" />
            </div>

            <div className="relative flex">
                {/* Sidebar - Desktop Only */}
                <DashboardSidebar
                    user={user}
                    profile={profile}
                    isInstructor={isInstructor}
                />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-h-screen">
                    {/* Top Navigation */}
                    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
                            {/* Logo - Mobile Only */}
                            <Link href="/" className="lg:hidden group flex items-center gap-2">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl blur-lg opacity-50" />
                                    <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                                        <Zap className="w-4 h-4 text-white" />
                                    </div>
                                </div>
                                <span className="font-black text-lg bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                                    UPIN LAB
                                </span>
                            </Link>

                            {/* Desktop: Page Title Area */}
                            <div className="hidden lg:block">
                                <h1 className="text-lg font-semibold text-slate-800">Dashboard</h1>
                            </div>

                            {/* Right Side */}
                            <div className="flex items-center gap-3">
                                {/* Wallet Balance */}
                                <NavWallet balance={walletBalance} variant="desktop" />

                                {/* Notifications */}
                                <NotificationBell
                                    userId={user.id}
                                    initialNotifications={notifications || []}
                                    initialUnreadCount={unreadCount || 0}
                                />

                                {/* Admin Panel Button */}
                                {isAdmin && (
                                    <Button asChild size="sm" variant="outline" className="hidden sm:flex gap-2 rounded-xl border-rose-200 bg-white hover:bg-rose-50 text-rose-600">
                                        <Link href="/admin">
                                            <Settings className="w-4 h-4" />
                                            Admin
                                        </Link>
                                    </Button>
                                )}

                                {/* User Dropdown */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="relative h-10 gap-2 rounded-xl hover:bg-rose-50 pr-2 pl-1">
                                            <Avatar className="h-8 w-8 ring-2 ring-rose-500/20">
                                                <AvatarImage src={avatarUrl} alt={fullName} />
                                                <AvatarFallback className={`bg-gradient-to-br ${currentRole.gradient} text-white text-xs font-bold`}>
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">
                                                {fullName}
                                            </span>
                                            <ChevronDown className="w-4 h-4 text-slate-400" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-64 p-2 rounded-2xl bg-white/95 backdrop-blur-xl border-slate-200/50 shadow-xl" align="end">
                                        {/* Profile Header */}
                                        <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-rose-50 to-pink-50 mb-2">
                                            <Avatar className="h-12 w-12 ring-2 ring-white shadow-lg">
                                                <AvatarImage src={avatarUrl} alt={fullName} />
                                                <AvatarFallback className={`bg-gradient-to-br ${currentRole.gradient} text-white font-bold`}>
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-slate-800 truncate">{fullName}</p>
                                                <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r ${currentRole.gradient} text-white mt-1`}>
                                                    <span>{currentRole.icon}</span>
                                                    <span>{currentRole.label}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <DropdownMenuSeparator className="bg-slate-100" />

                                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-rose-50">
                                            <Link href="/dashboard/profile" className="flex items-center gap-3 p-2">
                                                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                                                    <User className="w-4 h-4 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-slate-700">โปรไฟล์</p>
                                                    <p className="text-xs text-slate-400">จัดการข้อมูลส่วนตัว</p>
                                                </div>
                                            </Link>
                                        </DropdownMenuItem>

                                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-amber-50">
                                            <NavWallet balance={walletBalance} variant="dropdown" />
                                        </DropdownMenuItem>

                                        {userRole === 'guest' && (
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-amber-50">
                                                <Link href="/pricing" className="flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                                        <Crown className="w-4 h-4 text-amber-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">อัปเกรด</p>
                                                        <p className="text-xs text-slate-400">ปลดล็อกสิทธิ์พิเศษ</p>
                                                    </div>
                                                    <Sparkles className="w-4 h-4 text-amber-500 ml-auto animate-pulse" />
                                                </Link>
                                            </DropdownMenuItem>
                                        )}

                                        {/* Instructor Link */}
                                        {isInstructor ? (
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-violet-50">
                                                <Link href="/dashboard/instructor" className="flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                                        <GraduationCap className="w-4 h-4 text-white" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">Instructor Studio</p>
                                                        <p className="text-xs text-violet-500">จัดการคอร์สและรายได้</p>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        ) : hasPendingApplication ? (
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-amber-50">
                                                <Link href="/dashboard/become-instructor" className="flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                                        <Clock className="w-4 h-4 text-amber-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">สถานะใบสมัคร</p>
                                                        <p className="text-xs text-amber-500">รอพิจารณา</p>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        ) : (
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-violet-50">
                                                <Link href="/dashboard/become-instructor" className="flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                                        <GraduationCap className="w-4 h-4 text-violet-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">เป็น Instructor</p>
                                                        <p className="text-xs text-slate-400">สร้างคอร์สและรายได้</p>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        )}

                                        {isAdmin && (
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-rose-50">
                                                <Link href="/admin" className="flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center">
                                                        <Settings className="w-4 h-4 text-rose-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-700">จัดการระบบ</p>
                                                        <p className="text-xs text-slate-400">Admin Panel</p>
                                                    </div>
                                                </Link>
                                            </DropdownMenuItem>
                                        )}

                                        <DropdownMenuSeparator className="bg-slate-100" />

                                        <form action={logout}>
                                            <DropdownMenuItem asChild className="rounded-xl cursor-pointer hover:bg-red-50">
                                                <button type="submit" className="w-full flex items-center gap-3 p-2">
                                                    <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center">
                                                        <LogOut className="w-4 h-4 text-red-600" />
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="text-sm font-medium text-red-600">ออกจากระบบ</p>
                                                    </div>
                                                </button>
                                            </DropdownMenuItem>
                                        </form>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </header>

                    {/* Main Content */}
                    <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-8">
                        {children}
                    </main>
                </div>
            </div>

            {/* Mobile Bottom Nav */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-slate-200/50 safe-area-bottom">
                <div className="flex items-center justify-around py-2 px-2">
                    <Link href="/dashboard" className="flex flex-col items-center gap-1 px-3 py-2 text-slate-600 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50">
                        <Home className="w-5 h-5" />
                        <span className="text-[10px] font-medium">หน้าหลัก</span>
                    </Link>
                    <Link href="/dashboard/courses" className="flex flex-col items-center gap-1 px-3 py-2 text-slate-600 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50">
                        <BookOpen className="w-5 h-5" />
                        <span className="text-[10px] font-medium">คอร์ส</span>
                    </Link>
                    <Link href="/dashboard/wallet" className="flex flex-col items-center gap-1 px-3 py-2 text-slate-600 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50">
                        <Wallet className="w-5 h-5" />
                        <span className="text-[10px] font-medium">กระเป๋า</span>
                    </Link>
                    <Link href="/dashboard/programs" className="flex flex-col items-center gap-1 px-3 py-2 text-slate-600 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50">
                        <Package className="w-5 h-5" />
                        <span className="text-[10px] font-medium">โปรแกรม</span>
                    </Link>
                    <Link href="/dashboard/referral" className="flex flex-col items-center gap-1 px-3 py-2 text-slate-600 hover:text-rose-600 transition-colors rounded-xl hover:bg-rose-50">
                        <Users className="w-5 h-5" />
                        <span className="text-[10px] font-medium">ชวนเพื่อน</span>
                    </Link>
                </div>
            </div>

            <Toaster richColors position="top-center" />
            <AnnouncementModal userRole={userRole} />
        </div>
    )
}
