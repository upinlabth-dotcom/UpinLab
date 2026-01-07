'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
    Home,
    BookOpen,
    Wrench,
    Wallet,
    Users,
    User,
    Crown,
    Settings,
    LogOut,
    ChevronRight,
    Sparkles,
    GraduationCap,
    Shield
} from 'lucide-react'
import { logout } from '@/app/dashboard/actions'

interface SidebarProps {
    user: {
        email?: string
        user_metadata?: {
            full_name?: string
            avatar_url?: string
        }
    }
    profile: {
        role?: string
        full_name?: string
        avatar_url?: string
    } | null
    isInstructor?: boolean
}

const menuItems = [
    { href: '/dashboard', icon: Home, label: 'หน้าหลัก' },
    { href: '/dashboard/courses', icon: BookOpen, label: 'คอร์สเรียน' },
    { href: '/dashboard/programs', icon: Wrench, label: 'โปรแกรม' },
    { href: '/dashboard/wallet', icon: Wallet, label: 'กระเป๋าเงิน' },
    { href: '/dashboard/referral', icon: Users, label: 'ชวนเพื่อน' },
    { href: '/dashboard/profile', icon: User, label: 'โปรไฟล์' },
]

const roleConfig: Record<string, { label: string; color: string; bgColor: string; icon: typeof Crown }> = {
    guest: { label: 'Guest', color: 'text-slate-600', bgColor: 'bg-slate-100', icon: User },
    member: { label: 'Member', color: 'text-amber-600', bgColor: 'bg-gradient-to-r from-amber-100 to-orange-100', icon: Crown },
    diamond: { label: 'Diamond', color: 'text-cyan-600', bgColor: 'bg-gradient-to-r from-cyan-100 to-blue-100', icon: Sparkles },
    admin: { label: 'Admin', color: 'text-rose-600', bgColor: 'bg-gradient-to-r from-rose-100 to-pink-100', icon: Shield },
    super_admin: { label: 'Super Admin', color: 'text-violet-600', bgColor: 'bg-gradient-to-r from-violet-100 to-purple-100', icon: Shield },
}

export function DashboardSidebar({ user, profile, isInstructor }: SidebarProps) {
    const pathname = usePathname()
    const userRole = profile?.role || 'guest'
    const roleInfo = roleConfig[userRole] || roleConfig.guest
    const RoleIcon = roleInfo.icon

    const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
    const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url
    const initials = fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'

    const showUpgrade = userRole === 'guest' || userRole === 'member'

    return (
        <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 border-r border-slate-200/50 bg-white/80 backdrop-blur-xl">
            {/* User Profile Section */}
            <div className="p-6 border-b border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                    <div className="relative">
                        <Avatar className="h-12 w-12 ring-2 ring-rose-500/20">
                            <AvatarImage src={avatarUrl} alt={fullName} />
                            <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white font-bold">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 truncate">{fullName}</p>
                        <div className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium', roleInfo.bgColor, roleInfo.color)}>
                            <RoleIcon className="w-3 h-3" />
                            {roleInfo.label}
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                                isActive
                                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25'
                                    : 'text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                            )}
                        >
                            <item.icon className="w-5 h-5" />
                            {item.label}
                            {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                        </Link>
                    )
                })}

                {/* Instructor Link */}
                {isInstructor && (
                    <Link
                        href="/dashboard/instructor"
                        className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                            pathname.startsWith('/dashboard/instructor')
                                ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-lg shadow-violet-500/25'
                                : 'text-slate-600 hover:bg-violet-50 hover:text-violet-600'
                        )}
                    >
                        <GraduationCap className="w-5 h-5" />
                        Instructor Studio
                    </Link>
                )}
            </nav>

            {/* Upgrade Section */}
            {showUpgrade && (
                <div className="p-4 border-t border-slate-100">
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-pink-50 to-violet-50 border border-rose-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Crown className="w-5 h-5 text-rose-500" />
                            <span className="font-semibold text-slate-800 text-sm">อัพเกรดแพ็คเกจ</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-3">
                            {userRole === 'guest'
                                ? 'ปลดล็อคคอร์สทั้งหมด!'
                                : 'อัพเกรดเป็น Diamond!'
                            }
                        </p>
                        <Button asChild size="sm" className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl">
                            <Link href="/pricing">
                                <Sparkles className="w-4 h-4 mr-1" />
                                ดูแพ็คเกจ
                            </Link>
                        </Button>
                    </div>
                </div>
            )}

            {/* Logout */}
            <div className="p-4 border-t border-slate-100">
                <form action={logout}>
                    <button
                        type="submit"
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                        ออกจากระบบ
                    </button>
                </form>
            </div>
        </aside>
    )
}
