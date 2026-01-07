import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Users, Crown, Sparkles, User, Shield, Calendar, AlertCircle } from 'lucide-react'
import UserEditor from './user-editor'

export default async function UsersManagementPage() {
    const supabase = await createClient()

    // Check if user is super_admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (profile?.role !== 'super_admin') {
        redirect('/admin')
    }

    // Fetch all users
    const { data: users } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

    // Calculate stats
    const stats = {
        total: users?.length || 0,
        guest: users?.filter(u => u.role === 'guest').length || 0,
        member: users?.filter(u => u.role === 'member').length || 0,
        diamond: users?.filter(u => u.role === 'diamond').length || 0,
        admin: users?.filter(u => u.role === 'admin' || u.role === 'super_admin').length || 0,
    }

    const roleConfig: Record<string, { label: string; color: string; icon: any; gradient: string }> = {
        guest: { label: 'Guest', color: 'bg-slate-100 text-slate-700', icon: User, gradient: 'from-slate-400 to-slate-500' },
        member: { label: 'Member', color: 'bg-amber-100 text-amber-700', icon: Sparkles, gradient: 'from-amber-400 to-orange-500' },
        diamond: { label: 'Diamond', color: 'bg-cyan-100 text-cyan-700', icon: Crown, gradient: 'from-cyan-400 to-blue-500' },
        admin: { label: 'Admin', color: 'bg-rose-100 text-rose-700', icon: Shield, gradient: 'from-rose-400 to-pink-500' },
        super_admin: { label: 'Super Admin', color: 'bg-purple-100 text-purple-700', icon: Shield, gradient: 'from-purple-400 to-indigo-500' },
    }

    const isExpired = (expiresAt: string | null) => {
        if (!expiresAt) return false
        return new Date(expiresAt) < new Date()
    }

    const formatExpiration = (expiresAt: string | null) => {
        if (!expiresAt) return 'ตลอดชีพ'
        const date = new Date(expiresAt)
        const now = new Date()
        const diffDays = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

        if (diffDays < 0) {
            return `หมดอายุแล้ว ${Math.abs(diffDays)} วัน`
        } else if (diffDays === 0) {
            return 'หมดอายุวันนี้'
        } else if (diffDays <= 7) {
            return `เหลือ ${diffDays} วัน`
        } else {
            return date.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">จัดการผู้ใช้งาน</h1>
                <p className="text-slate-500">จัดการแพ็กเกจและวันหมดอายุสมาชิก</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                <Users className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                                <p className="text-xs text-slate-500">ทั้งหมด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                <User className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-600">{stats.guest}</p>
                                <p className="text-xs text-slate-500">Guest</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Sparkles className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-amber-600">{stats.member}</p>
                                <p className="text-xs text-slate-500">Member</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center">
                                <Crown className="w-5 h-5 text-cyan-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-cyan-600">{stats.diamond}</p>
                                <p className="text-xs text-slate-500">Diamond</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-rose-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-rose-600">{stats.admin}</p>
                                <p className="text-xs text-slate-500">Admin</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Users Table */}
            <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                <CardHeader className="border-b border-slate-100">
                    <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-rose-500" />
                        รายชื่อผู้ใช้งาน
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50">
                                <TableHead>ผู้ใช้</TableHead>
                                <TableHead>แพ็กเกจ</TableHead>
                                <TableHead>วันหมดอายุ</TableHead>
                                <TableHead>สมัครเมื่อ</TableHead>
                                <TableHead className="text-right">จัดการ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users?.map((u) => {
                                const config = roleConfig[u.role] || roleConfig.guest
                                const RoleIcon = config.icon
                                const expired = isExpired(u.membership_expires_at)

                                return (
                                    <TableRow key={u.id} className="hover:bg-slate-50">
                                        <TableCell>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {u.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-sm text-slate-500">{u.email}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
                                                <RoleIcon className="w-3 h-3" />
                                                {config.label}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            {u.role === 'guest' || u.role === 'admin' || u.role === 'super_admin' ? (
                                                <span className="text-sm text-slate-400">-</span>
                                            ) : expired ? (
                                                <span className="inline-flex items-center gap-1 text-sm text-red-600">
                                                    <AlertCircle className="w-3 h-3" />
                                                    {formatExpiration(u.membership_expires_at)}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                                                    <Calendar className="w-3 h-3 text-slate-400" />
                                                    {formatExpiration(u.membership_expires_at)}
                                                </span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-sm text-slate-500">
                                            {new Date(u.created_at).toLocaleDateString('th-TH', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {u.role !== 'super_admin' ? (
                                                <UserEditor user={u} />
                                            ) : (
                                                <span className="text-xs text-slate-400">ไม่สามารถแก้ไขได้</span>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                )
                            })}
                            {(!users || users.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center h-24 text-slate-400">
                                        ยังไม่มีผู้ใช้ในระบบ
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
