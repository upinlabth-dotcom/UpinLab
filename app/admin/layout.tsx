import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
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
import { LayoutDashboard, BookOpen, Users, Package, Ticket, Settings, Home, ArrowLeft, ChevronDown, LogOut, Receipt, GraduationCap, CreditCard, Coins, Megaphone, Gift, Banknote } from 'lucide-react'
import { logout } from '../dashboard/actions'

interface NavItem {
    href: string
    icon: React.ComponentType<{ className?: string }>
    label: string
    color: string
}

interface NavSection {
    title: string
    items: NavItem[]
}

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role, avatar_url, full_name')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'admin' && profile?.role !== 'super_admin') {
        redirect('/dashboard')
    }

    const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url
    const fullName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'Admin'
    const initials = fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

    // Grouped navigation
    const navSections: NavSection[] = [
        {
            title: '',
            items: [
                { href: '/admin', icon: LayoutDashboard, label: 'ภาพรวม', color: 'from-indigo-500 to-blue-500' },
            ]
        },
        {
            title: 'เนื้อหา',
            items: [
                { href: '/admin/courses', icon: BookOpen, label: 'คอร์ส', color: 'from-violet-500 to-purple-500' },
                { href: '/admin/programs', icon: Package, label: 'Programs', color: 'from-blue-500 to-cyan-500' },
            ]
        },
        {
            title: 'ผู้ใช้',
            items: [
                { href: '/admin/users', icon: Users, label: 'จัดการผู้ใช้', color: 'from-sky-500 to-blue-500' },
                { href: '/admin/instructors', icon: GraduationCap, label: 'Instructors', color: 'from-teal-500 to-emerald-500' },
            ]
        },
        {
            title: 'การเงิน',
            items: [
                { href: '/admin/orders', icon: Receipt, label: 'คำสั่งซื้อ', color: 'from-emerald-500 to-teal-500' },
                { href: '/admin/payouts', icon: CreditCard, label: 'บัญชีรับเงิน', color: 'from-cyan-500 to-teal-500' },
                { href: '/admin/instructor-payouts', icon: Banknote, label: 'จ่ายเงิน Instructor', color: 'from-green-500 to-emerald-500' },
            ]
        },
        {
            title: 'โปรโมชั่น',
            items: [
                { href: '/admin/creator-points', icon: Coins, label: 'Creator Points', color: 'from-amber-500 to-orange-500' },
                { href: '/admin/rewards', icon: Gift, label: 'แจกรางวัล', color: 'from-rose-500 to-pink-500' },
                { href: '/admin/coupons', icon: Ticket, label: 'คูปอง', color: 'from-pink-500 to-rose-500' },
            ]
        },
        {
            title: '',
            items: [
                { href: '/admin/announcements', icon: Megaphone, label: 'ประกาศ', color: 'from-purple-500 to-indigo-500' },
            ]
        },
    ]

    // Flat list for mobile nav
    const mobileNavItems = [
        { href: '/admin', icon: LayoutDashboard, label: 'หน้าหลัก', color: 'from-indigo-500 to-blue-500' },
        { href: '/admin/orders', icon: Receipt, label: 'คำสั่งซื้อ', color: 'from-emerald-500 to-teal-500' },
        { href: '/admin/users', icon: Users, label: 'ผู้ใช้', color: 'from-sky-500 to-blue-500' },
        { href: '/admin/courses', icon: BookOpen, label: 'คอร์ส', color: 'from-violet-500 to-purple-500' },
    ]

    return (
        <div className="flex min-h-screen">
            {/* Sidebar */}
            <aside className="hidden md:flex w-56 flex-col bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white flex-shrink-0">
                {/* Logo */}
                <div className="p-4 border-b border-white/10">
                    <Link href="/admin" className="flex items-center gap-2 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-lg blur opacity-50 group-hover:opacity-75 transition-opacity" />
                            <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center">
                                <Settings className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <span className="font-black text-base bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
                            ADMIN
                        </span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-2 overflow-y-auto">
                    {navSections.map((section, sectionIndex) => (
                        <div key={sectionIndex} className={section.title ? 'mt-4 first:mt-0' : ''}>
                            {section.title && (
                                <p className="px-3 mb-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                                    {section.title}
                                </p>
                            )}
                            <div className="space-y-0.5">
                                {section.items.map((item) => (
                                    <Link key={item.href} href={item.href}>
                                        <Button
                                            variant="ghost"
                                            className="w-full justify-start text-slate-300 hover:text-white hover:bg-white/10 gap-2.5 h-9 rounded-lg group transition-all duration-200 text-sm"
                                        >
                                            <div className={`w-6 h-6 rounded-md bg-gradient-to-br ${item.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                                <item.icon className="w-3 h-3 text-white" />
                                            </div>
                                            <span className="font-medium">{item.label}</span>
                                        </Button>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>

            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-slate-50 via-white to-slate-50">
                {/* Top Header */}
                <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/50">
                    <div className="flex h-14 items-center justify-between px-4">
                        {/* Mobile Logo */}
                        <div className="md:hidden flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center">
                                <Settings className="w-4 h-4 text-white" />
                            </div>
                            <span className="font-black text-base bg-gradient-to-r from-indigo-500 to-blue-500 bg-clip-text text-transparent">
                                ADMIN
                            </span>
                        </div>

                        {/* Desktop: Back to Dashboard Button */}
                        <div className="hidden md:flex items-center gap-3">
                            <Link href="/dashboard">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 rounded-lg border-indigo-200 hover:border-indigo-300 hover:bg-indigo-50 text-indigo-600 font-medium"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                    กลับ Dashboard
                                </Button>
                            </Link>
                            <div className="h-5 w-px bg-slate-200" />
                            <h1 className="text-sm font-semibold text-slate-700">แผงควบคุม Admin</h1>
                        </div>

                        {/* User Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-9 gap-2 rounded-lg hover:bg-indigo-50 pr-2 pl-1">
                                    <Avatar className="h-7 w-7 ring-2 ring-indigo-500/20">
                                        <AvatarImage src={avatarUrl} alt={fullName} />
                                        <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-blue-500 text-white text-xs font-bold">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">
                                        {fullName}
                                    </span>
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56 p-2 rounded-xl" align="end">
                                <div className="px-2 py-1.5 mb-1">
                                    <p className="text-sm font-semibold text-slate-800">{fullName}</p>
                                    <p className="text-xs text-slate-500 capitalize">{profile?.role}</p>
                                </div>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                    <Link href="/dashboard" className="flex items-center gap-2">
                                        <Home className="w-4 h-4" />
                                        <span>กลับไปยังแอป</span>
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <form action={logout}>
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50">
                                        <button type="submit" className="w-full flex items-center gap-2">
                                            <LogOut className="w-4 h-4" />
                                            <span>ออกจากระบบ</span>
                                        </button>
                                    </DropdownMenuItem>
                                </form>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* Mobile Bottom Nav */}
                <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-t border-slate-200 safe-area-bottom">
                    <div className="flex items-center justify-around py-2">
                        {mobileNavItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="flex flex-col items-center gap-1 px-3 py-1 text-slate-600 hover:text-indigo-600 transition-colors"
                            >
                                <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center`}>
                                    <item.icon className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-[10px] font-medium">{item.label}</span>
                            </Link>
                        ))}
                        <Link
                            href="/dashboard"
                            className="flex flex-col items-center gap-1 px-3 py-1"
                        >
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center">
                                <Home className="w-4 h-4 text-white" />
                            </div>
                            <span className="text-[10px] font-medium text-slate-600">กลับ</span>
                        </Link>
                    </div>
                </div>

                {/* Page Content */}
                <main className="flex-1 p-4 pb-24 md:pb-4 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    )
}
