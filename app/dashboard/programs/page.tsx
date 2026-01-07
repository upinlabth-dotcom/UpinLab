import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Download, Lock, Package, Sparkles, Crown, ArrowRight, Wrench, Zap } from 'lucide-react'
import Link from 'next/link'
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

export default async function DashboardProgramsPage() {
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

    // Fetch all programs
    const { data: programs, error } = await supabase
        .from('programs')
        .select('*')
        .order('created_at', { ascending: false })

    const accessiblePrograms = programs?.filter(program =>
        hasAccess(userRole, program.required_role || 'diamond')
    ) || []

    const lockedPrograms = programs?.filter(program =>
        !hasAccess(userRole, program.required_role || 'diamond')
    ) || []

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="animate-slide-down">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg">
                                <Wrench className="w-5 h-5 text-white" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold text-slate-800">Programs & Tools</h1>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-slate-500">สถานะบัญชี:</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${roleInfo.bgColor} ${roleInfo.color}`}>
                                {roleInfo.label}
                            </span>
                            <span className="text-slate-400">|</span>
                            <span className="text-slate-500">
                                เข้าถึงได้ <span className="font-semibold text-violet-600">{accessiblePrograms.length}</span> programs
                            </span>
                        </div>
                    </div>
                    {userRole !== 'diamond' && userRole !== 'admin' && userRole !== 'super_admin' && (
                        <Link
                            href="/pricing"
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                        >
                            <Sparkles className="w-4 h-4" />
                            อัพเกรดเป็น Diamond
                        </Link>
                    )}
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
                    <p className="font-medium">เกิดข้อผิดพลาดในการโหลด Programs</p>
                    <p className="text-sm mt-1">{error.message}</p>
                </div>
            )}

            {/* Accessible Programs */}
            {accessiblePrograms.length > 0 && (
                <div className="animate-slide-up delay-200">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center">
                            <Download className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Programs ที่ดาวน์โหลดได้</h2>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-xs font-medium">
                            {accessiblePrograms.length} programs
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {accessiblePrograms.map((program, i) => (
                            <div
                                key={program.id}
                                className="animate-slide-up"
                                style={{ animationDelay: `${200 + i * 50}ms` }}
                            >
                                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 p-5 hover:shadow-lg hover:border-violet-200 transition-all group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                            {program.icon ? (
                                                <span className="text-2xl">{program.icon}</span>
                                            ) : (
                                                <Package className="w-6 h-6 text-white" />
                                            )}
                                        </div>
                                        {program.version && (
                                            <span className="px-2 py-1 rounded-lg bg-violet-100 text-violet-600 text-xs font-medium">
                                                v{program.version}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 mb-2">{program.name}</h3>
                                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{program.description}</p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-violet-500 font-medium">
                                            {program.required_role === 'member' ? 'Member' : 'Diamond'}
                                        </span>
                                        {program.download_url ? (
                                            <a
                                                href={program.download_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-violet-500/25 transition-all"
                                            >
                                                <Download className="w-4 h-4" />
                                                ดาวน์โหลด
                                            </a>
                                        ) : (
                                            <span className="text-sm text-slate-400">เร็วๆ นี้</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Locked Programs */}
            {lockedPrograms.length > 0 && (
                <div className="animate-slide-up delay-400">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                            <Lock className="w-4 h-4 text-white" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Programs ที่ต้องอัพเกรด</h2>
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 text-xs font-medium">
                            {lockedPrograms.length} programs
                        </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {lockedPrograms.map((program, i) => (
                            <div
                                key={program.id}
                                className="animate-slide-up"
                                style={{ animationDelay: `${400 + i * 50}ms` }}
                            >
                                <div className="relative overflow-hidden rounded-2xl bg-slate-50 border border-slate-200 p-5 group">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-slate-200 flex items-center justify-center">
                                            <Lock className="w-6 h-6 text-slate-400" />
                                        </div>
                                        {program.version && (
                                            <span className="px-2 py-1 rounded-lg bg-slate-200 text-slate-500 text-xs font-medium">
                                                v{program.version}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-600 mb-2">{program.name}</h3>
                                    <p className="text-sm text-slate-400 mb-4 line-clamp-2">{program.description}</p>

                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-amber-500 font-medium flex items-center gap-1">
                                            <Crown className="w-3 h-3" />
                                            {program.required_role === 'member' ? 'Member' : 'Diamond'}
                                        </span>
                                        <Link
                                            href="/pricing"
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-amber-500/25 transition-all"
                                        >
                                            อัพเกรด
                                            <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </div>

                                    {/* Lock overlay on hover */}
                                    <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px] rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Link
                                            href="/pricing"
                                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium shadow-lg hover:shadow-xl transition-shadow flex items-center gap-2"
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            ปลดล็อก Programs ทั้งหมด
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State */}
            {(!programs || programs.length === 0) && !error && (
                <div className="text-center py-16 animate-slide-up delay-200">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center mx-auto mb-4">
                        <Package className="w-10 h-10 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">ยังไม่มี Programs ในขณะนี้</h3>
                    <p className="text-slate-500 mb-6">โปรดเข้ามาเช็คใหม่ภายหลัง</p>
                </div>
            )}

            {/* Feature Highlight */}
            {(userRole === 'diamond' || userRole === 'admin' || userRole === 'super_admin') && accessiblePrograms.length > 0 && (
                <div className="animate-slide-up delay-500">
                    <div className="relative overflow-hidden rounded-2xl p-6 bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500">
                        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                        <div className="relative flex flex-col md:flex-row md:items-center gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                                    <Zap className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">คุณมีสิทธิ์ Diamond</p>
                                    <p className="text-white/70 text-sm">เข้าถึง Programs และ Tools ทั้งหมดได้ไม่จำกัด</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
