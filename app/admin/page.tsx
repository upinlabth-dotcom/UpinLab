import { createClient } from '@/lib/supabase/server'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import {
    Users, BookOpen, DollarSign, TrendingUp,
    Receipt, GraduationCap, CreditCard, Coins,
    AlertTriangle, BarChart3, CheckCircle2, Clock,
    ArrowRight, ShoppingCart, Crown, Package, Ticket,
    UserPlus, Globe, Lock, Sparkles
} from 'lucide-react'

export default async function AdminDashboard() {
    const supabase = await createClient()

    // Get current date info
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Fetch essential stats in parallel
    const [
        { count: totalUsers },
        { count: todayUsers },
        { count: monthUsers },
        { count: totalCourses },
        { count: publishedCourses },
        { count: totalPrograms },
        { data: paidOrders },
        { data: monthOrders },
        { count: pendingOrdersCount },
        { count: totalInstructors },
        { count: pendingInstructorApps },
        { count: pendingPayouts },
        { count: memberCount },
        { count: diamondCount },
        { count: activeCoupons },
        { data: recentOrders },
        { data: dailyStats }
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', today.toISOString()),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).gte('created_at', monthAgo.toISOString()),
        supabase.from('courses').select('*', { count: 'exact', head: true }),
        supabase.from('courses').select('*', { count: 'exact', head: true }).eq('status', 'published'),
        supabase.from('programs').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('amount').eq('status', 'paid'),
        supabase.from('orders').select('amount').eq('status', 'paid').gte('verified_at', monthAgo.toISOString()),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending').not('submitted_at', 'is', null),
        supabase.from('instructor_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('instructor_applications').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('instructor_payout_info').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'member'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'diamond'),
        supabase.from('coupons').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('orders').select('id, amount, package_type, status, created_at, user_id').order('created_at', { ascending: false }).limit(5),
        supabase.from('profiles').select('created_at').gte('created_at', weekAgo.toISOString())
    ])

    // Calculate values
    const totalRevenue = paidOrders?.reduce((sum, o) => sum + Number(o.amount), 0) || 0
    const monthRevenue = monthOrders?.reduce((sum, o) => sum + Number(o.amount), 0) || 0
    const guestCount = (totalUsers || 0) - (memberCount || 0) - (diamondCount || 0)
    const totalPendingItems = (pendingOrdersCount || 0) + (pendingInstructorApps || 0) + (pendingPayouts || 0)

    // Get user info for recent orders
    const userIds = [...new Set(recentOrders?.map(o => o.user_id) || [])]
    const { data: orderUsers } = userIds.length > 0
        ? await supabase.from('profiles').select('id, email, full_name').in('id', userIds)
        : { data: [] }

    const ordersWithUsers = recentOrders?.map(order => ({
        ...order,
        user: orderUsers?.find(u => u.id === order.user_id)
    }))

    // Daily chart data
    const dailyData: number[] = []
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
        const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000)
        const count = dailyStats?.filter(u => {
            const d = new Date(u.created_at)
            return d >= date && d < nextDate
        }).length || 0
        dailyData.push(count)
    }
    const maxDaily = Math.max(...dailyData, 1)
    const weekTotal = dailyData.reduce((a, b) => a + b, 0)

    return (
        <div className="space-y-6 max-w-6xl">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center">
                            <BarChart3 className="w-4 h-4 text-white" />
                        </div>
                        ภาพรวมระบบ
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        ระบบปกติ
                    </span>
                </div>
            </div>

            {/* Pending Tasks Alert */}
            {totalPendingItems > 0 && (
                <Card className="border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl overflow-hidden">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/20">
                                <AlertTriangle className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="font-bold text-amber-900">งานรอดำเนินการ</h3>
                                <p className="text-xs text-amber-700">{totalPendingItems} รายการที่ต้องตรวจสอบ</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {(pendingOrdersCount || 0) > 0 && (
                                <Link href="/admin/orders" className="flex items-center justify-between p-3 rounded-xl bg-white/80 border border-amber-200 hover:bg-white hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-2">
                                        <Receipt className="w-4 h-4 text-amber-600" />
                                        <span className="text-sm font-medium text-amber-900">คำสั่งซื้อรอตรวจ</span>
                                    </div>
                                    <Badge className="bg-amber-500 text-white group-hover:bg-amber-600">{pendingOrdersCount}</Badge>
                                </Link>
                            )}
                            {(pendingInstructorApps || 0) > 0 && (
                                <Link href="/admin/instructors" className="flex items-center justify-between p-3 rounded-xl bg-white/80 border border-amber-200 hover:bg-white hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-2">
                                        <GraduationCap className="w-4 h-4 text-amber-600" />
                                        <span className="text-sm font-medium text-amber-900">Instructor รออนุมัติ</span>
                                    </div>
                                    <Badge className="bg-amber-500 text-white group-hover:bg-amber-600">{pendingInstructorApps}</Badge>
                                </Link>
                            )}
                            {(pendingPayouts || 0) > 0 && (
                                <Link href="/admin/payouts" className="flex items-center justify-between p-3 rounded-xl bg-white/80 border border-amber-200 hover:bg-white hover:shadow-md transition-all group">
                                    <div className="flex items-center gap-2">
                                        <CreditCard className="w-4 h-4 text-amber-600" />
                                        <span className="text-sm font-medium text-amber-900">บัญชีรับเงินรออนุมัติ</span>
                                    </div>
                                    <Badge className="bg-amber-500 text-white group-hover:bg-amber-600">{pendingPayouts}</Badge>
                                </Link>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Grid */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
                {/* Users */}
                <Card className="relative rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-cyan-50" />
                    <CardContent className="relative p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <Users className="w-5 h-5 text-white" />
                            </div>
                            {(todayUsers || 0) > 0 && (
                                <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                    +{todayUsers} วันนี้
                                </span>
                            )}
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{totalUsers?.toLocaleString() || 0}</p>
                        <p className="text-xs text-slate-500 mb-2">ผู้ใช้ทั้งหมด</p>
                        <div className="flex items-center gap-2 text-[10px]">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">👤 {guestCount}</span>
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">⭐ {memberCount || 0}</span>
                            <span className="px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-700">💎 {diamondCount || 0}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Revenue */}
                <Card className="relative rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-teal-50" />
                    <CardContent className="relative p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                                <DollarSign className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">฿{totalRevenue.toLocaleString()}</p>
                        <p className="text-xs text-slate-500 mb-2">รายได้รวม</p>
                        <div className="flex items-center gap-1 text-xs">
                            <TrendingUp className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-600 font-medium">฿{monthRevenue.toLocaleString()}</span>
                            <span className="text-slate-400">เดือนนี้</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Courses */}
                <Card className="relative rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-violet-50 to-purple-50" />
                    <CardContent className="relative p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
                                <BookOpen className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{totalCourses || 0}</p>
                        <p className="text-xs text-slate-500 mb-2">คอร์สทั้งหมด</p>
                        <div className="flex items-center gap-2 text-[10px]">
                            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                                <Globe className="w-2.5 h-2.5" /> {publishedCourses || 0}
                            </span>
                            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                                <Lock className="w-2.5 h-2.5" /> {(totalCourses || 0) - (publishedCourses || 0)}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                {/* Instructors */}
                <Card className="relative rounded-2xl border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-rose-50 to-pink-50" />
                    <CardContent className="relative p-4">
                        <div className="flex items-center justify-between mb-2">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/20">
                                <GraduationCap className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-slate-800">{totalInstructors || 0}</p>
                        <p className="text-xs text-slate-500 mb-2">Instructors</p>
                        <div className="flex items-center gap-2 text-[10px]">
                            <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">📦 {totalPrograms || 0} Programs</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid gap-4 lg:grid-cols-5">
                {/* Chart - 3 cols */}
                <Card className="lg:col-span-3 rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <UserPlus className="w-4 h-4 text-indigo-500" />
                                <h3 className="font-semibold text-slate-800 text-sm">ผู้ใช้ใหม่ 7 วัน</h3>
                            </div>
                            <span className="text-lg font-bold text-indigo-600">{weekTotal} คน</span>
                        </div>
                        <div className="flex items-end gap-1.5 h-28">
                            {dailyData.map((value, index) => {
                                const height = (value / maxDaily) * 100
                                const date = new Date(today.getTime() - (6 - index) * 24 * 60 * 60 * 1000)
                                const dayName = date.toLocaleDateString('th-TH', { weekday: 'short' })
                                const isToday = index === 6
                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-1 group">
                                        <span className="text-[10px] font-medium text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {value}
                                        </span>
                                        <div className="w-full flex flex-col justify-end h-20">
                                            <div
                                                className={`w-full rounded-lg transition-all ${isToday
                                                    ? 'bg-gradient-to-t from-indigo-500 to-blue-400'
                                                    : 'bg-gradient-to-t from-slate-300 to-slate-200 group-hover:from-indigo-400 group-hover:to-blue-300'
                                                    }`}
                                                style={{ height: `${Math.max(height, 10)}%` }}
                                            />
                                        </div>
                                        <span className={`text-[10px] ${isToday ? 'font-bold text-indigo-600' : 'text-slate-400'}`}>
                                            {isToday ? 'วันนี้' : dayName}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </CardContent>
                </Card>

                {/* Quick Stats - 2 cols */}
                <Card className="lg:col-span-2 rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <h3 className="font-semibold text-slate-800 text-sm mb-3 flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-amber-500" />
                            เดือนนี้
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                                <div className="flex items-center gap-2">
                                    <UserPlus className="w-4 h-4 text-blue-500" />
                                    <span className="text-sm text-slate-600">ผู้ใช้ใหม่</span>
                                </div>
                                <span className="font-bold text-slate-800">{monthUsers || 0}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                    <span className="text-sm text-slate-600">คำสั่งซื้อสำเร็จ</span>
                                </div>
                                <span className="font-bold text-slate-800">{paidOrders?.length || 0}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                                <div className="flex items-center gap-2">
                                    <DollarSign className="w-4 h-4 text-emerald-500" />
                                    <span className="text-sm text-slate-600">รายได้</span>
                                </div>
                                <span className="font-bold text-emerald-600">฿{monthRevenue.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50">
                                <div className="flex items-center gap-2">
                                    <Ticket className="w-4 h-4 text-rose-500" />
                                    <span className="text-sm text-slate-600">คูปองใช้งาน</span>
                                </div>
                                <span className="font-bold text-slate-800">{activeCoupons || 0}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Orders */}
            <Card className="rounded-2xl border-0 shadow-sm">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <ShoppingCart className="w-4 h-4 text-emerald-500" />
                            <h3 className="font-semibold text-slate-800 text-sm">คำสั่งซื้อล่าสุด</h3>
                        </div>
                        <Button asChild variant="ghost" size="sm" className="text-xs h-7 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                            <Link href="/admin/orders">
                                ดูทั้งหมด <ArrowRight className="w-3 h-3 ml-1" />
                            </Link>
                        </Button>
                    </div>
                    {ordersWithUsers && ordersWithUsers.length > 0 ? (
                        <div className="space-y-2">
                            {ordersWithUsers.slice(0, 5).map((order) => (
                                <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${order.status === 'paid'
                                            ? 'bg-emerald-100'
                                            : order.status === 'pending'
                                                ? 'bg-amber-100'
                                                : 'bg-slate-100'
                                            }`}>
                                            {order.status === 'paid' ? (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                            ) : order.status === 'pending' ? (
                                                <Clock className="w-4 h-4 text-amber-600" />
                                            ) : (
                                                <Receipt className="w-4 h-4 text-slate-400" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">
                                                {order.user?.full_name || order.user?.email?.split('@')[0] || 'Unknown'}
                                            </p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-slate-400">
                                                    {order.package_type === 'diamond' ? '💎 Diamond' : '⭐ Member'}
                                                </span>
                                                <span className="text-[10px] text-slate-300">•</span>
                                                <span className="text-[10px] text-slate-400">
                                                    {new Date(order.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-slate-800">฿{Number(order.amount).toLocaleString()}</p>
                                        <Badge variant="secondary" className={`text-[10px] ${order.status === 'paid'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : order.status === 'pending'
                                                ? 'bg-amber-100 text-amber-700'
                                                : 'bg-slate-100 text-slate-600'
                                            }`}>
                                            {order.status === 'paid' ? 'สำเร็จ' : order.status === 'pending' ? 'รอตรวจ' : order.status}
                                        </Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            <p className="text-sm">ยังไม่มีคำสั่งซื้อ</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
