import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    BookOpen, Users, Star, TrendingUp, DollarSign,
    Eye, Clock, Plus, ArrowRight, CheckCircle2,
    AlertCircle, CreditCard, Sparkles, Play, Rocket, Coins, Zap
} from 'lucide-react'

export default async function InstructorDashboardPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // First get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) redirect('/dashboard/become-instructor')

    // Fetch instructor data
    const [
        { data: courses },
        { data: payoutInfo },
        { data: pendingPayout },
        { data: profile },
        { data: pointsData }
    ] = await Promise.all([
        supabase
            .from('courses')
            .select('*')
            .eq('instructor_id', instructorProfile.id)
            .order('created_at', { ascending: false }),
        supabase
            .from('instructor_payout_info')
            .select('*')
            .eq('user_id', user.id)
            .eq('is_active', true)
            .single(),
        supabase
            .from('instructor_payout_info')
            .select('*')
            .eq('user_id', user.id)
            .eq('status', 'pending')
            .single(),
        supabase
            .from('profiles')
            .select('full_name')
            .eq('id', user.id)
            .single(),
        supabase
            .from('instructor_points')
            .select('balance')
            .eq('instructor_id', instructorProfile.id)
            .single()
    ])

    const pointBalance = pointsData?.balance || 0

    const allCourses = courses || []
    const publishedCourses = allCourses.filter(c => c.status === 'published')
    const draftCourses = allCourses.filter(c => c.status === 'draft')

    // Calculate stats (mock data for now)
    const totalStudents = allCourses.reduce((sum, c) => sum + (c.enrolled_count || 0), 0)
    const totalViews = allCourses.reduce((sum, c) => sum + (c.view_count || 0), 0)
    const avgRating = 4.8 // Mock

    const firstName = profile?.full_name?.split(' ')[0] || 'Instructor'

    return (
        <div className="space-y-6">
            {/* Welcome Header */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 p-8">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMtOS45NDEgMC0xOCA4LjA1OS0xOCAxOHM4LjA1OSAxOCAxOCAxOGM5Ljk0MSAwIDE4LTguMDU5IDE4LTE4cy04LjA1OS0xOC0xOC0xOHptMCAzMmMtNy43MzIgMC0xNC02LjI2OC0xNC0xNHM2LjI2OC0xNCAxNC0xNCAxNCA2LjI2OCAxNCAxNC02LjI2OCAxNC0xNCAxNHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjA1Ii8+PC9nPjwvc3ZnPg==')] opacity-30" />
                <div className="relative">
                    <div className="flex items-center gap-2 text-white/80 text-sm mb-2">
                        <Sparkles className="w-4 h-4" />
                        <span>Instructor Studio</span>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        สวัสดี, {firstName}!
                    </h1>
                    <p className="text-white/70 mb-6">
                        จัดการคอร์สและติดตามรายได้ของคุณได้ที่นี่
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <Button asChild className="bg-white text-violet-600 hover:bg-white/90 shadow-lg shadow-white/20 rounded-xl gap-2">
                            <Link href="/dashboard/instructor/courses/new">
                                <Plus className="w-4 h-4" />
                                สร้างคอร์สใหม่
                            </Link>
                        </Button>
                        <Button asChild variant="secondary" className="rounded-xl gap-2">
                            <Link href="/dashboard/instructor/courses">
                                <BookOpen className="w-4 h-4" />
                                ดูคอร์สทั้งหมด
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Bank Account Alert */}
            {!payoutInfo && !pendingPayout && (
                <Card className="border-amber-500/30 bg-amber-500/10 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                            <CreditCard className="w-6 h-6 text-amber-400" />
                        </div>
                        <div className="flex-1">
                            <p className="font-semibold text-amber-200">ยังไม่ได้ตั้งค่าบัญชีรับเงิน</p>
                            <p className="text-sm text-amber-300/70">
                                เพิ่มบัญชีธนาคารเพื่อรับรายได้จากการขายคอร์ส
                            </p>
                        </div>
                        <Button asChild size="sm" variant="warning" className="rounded-xl">
                            <Link href="/dashboard/instructor/payout">
                                ตั้งค่าเลย
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}

            {pendingPayout && (
                <Card className="border-blue-500/30 bg-blue-500/10 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                            <Clock className="w-6 h-6 text-blue-400" />
                        </div>
                        <div className="flex-1">
                            <p className="font-semibold text-blue-200">กำลังรออนุมัติบัญชีรับเงิน</p>
                            <p className="text-sm text-blue-300/70">
                                แอดมินจะโทรยืนยันตัวตนก่อนอนุมัติ
                            </p>
                        </div>
                        <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30">
                            รอตรวจสอบ
                        </Badge>
                    </CardContent>
                </Card>
            )}

            {/* Promotion CTA Banner */}
            {publishedCourses.length > 0 && (
                <Card className="bg-gradient-to-r from-rose-500/20 via-pink-500/20 to-violet-500/20 border-rose-500/30 rounded-2xl overflow-hidden">
                    <CardContent className="p-5">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
                                    <Rocket className="w-7 h-7 text-white" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                        <Zap className="w-4 h-4 text-amber-400" />
                                        โปรโมทคอร์สเพิ่มยอดขาย!
                                    </h3>
                                    <p className="text-sm text-white/60">ใช้ Creator Points โปรโมทคอร์สให้ติดอันดับต้นๆ เพิ่มการมองเห็น 5-10 เท่า</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="px-4 py-2 rounded-xl bg-white/10 text-amber-300 font-bold flex items-center gap-2">
                                    <Coins className="w-4 h-4" />
                                    {pointBalance.toLocaleString()} แต้ม
                                </div>
                                <Button asChild className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl gap-2 shadow-lg shadow-rose-500/30">
                                    <Link href={`/dashboard/instructor/courses/${publishedCourses[0].id}/promote`}>
                                        <Rocket className="w-4 h-4" />
                                        โปรโมทเลย
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
                <Card className="bg-white/5 border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                                <BookOpen className="w-6 h-6 text-white" />
                            </div>
                            <Badge className="bg-violet-500/20 text-violet-300 border-violet-500/30">
                                +{draftCourses.length} ฉบับร่าง
                            </Badge>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{allCourses.length}</p>
                        <p className="text-sm text-white/50">คอร์สทั้งหมด</p>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                                <Users className="w-6 h-6 text-white" />
                            </div>
                            <TrendingUp className="w-5 h-5 text-emerald-400" />
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{totalStudents}</p>
                        <p className="text-sm text-white/50">ผู้เรียนทั้งหมด</p>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                                <Star className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{avgRating}</p>
                        <p className="text-sm text-white/50">คะแนนเฉลี่ย</p>
                    </CardContent>
                </Card>

                <Card className="bg-white/5 border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center">
                                <Eye className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{totalViews.toLocaleString()}</p>
                        <p className="text-sm text-white/50">ยอดเข้าชม</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30 rounded-2xl hover:bg-amber-500/30 transition-colors">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                                <Coins className="w-6 h-6 text-white" />
                            </div>
                            <Sparkles className="w-5 h-5 text-amber-400" />
                        </div>
                        <p className="text-3xl font-bold text-amber-300 mb-1">{pointBalance.toLocaleString()}</p>
                        <p className="text-sm text-amber-400/70">Creator Points</p>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Courses & Quick Actions */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Recent Courses */}
                <div className="lg:col-span-2">
                    <Card className="bg-white/5 border-white/10 rounded-2xl">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="text-white flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-violet-400" />
                                คอร์สล่าสุด
                            </CardTitle>
                            <Button asChild variant="link" size="sm" className="gap-1">
                                <Link href="/dashboard/instructor/courses">
                                    ดูทั้งหมด
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {allCourses.length > 0 ? (
                                <div className="space-y-3">
                                    {allCourses.slice(0, 5).map((course) => (
                                        <Link
                                            key={course.id}
                                            href={`/dashboard/instructor/courses/${course.id}`}
                                            className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors group"
                                        >
                                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                {course.cover_image ? (
                                                    <img src={course.cover_image} alt={course.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Play className="w-6 h-6 text-violet-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-white truncate group-hover:text-violet-300 transition-colors">
                                                    {course.title}
                                                </p>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <Badge className={`text-xs ${course.status === 'published'
                                                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                                            : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                                                        }`}>
                                                        {course.status === 'published' ? 'เผยแพร่แล้ว' : 'ฉบับร่าง'}
                                                    </Badge>
                                                    <span className="text-xs text-white/40">
                                                        {course.enrolled_count || 0} ผู้เรียน
                                                    </span>
                                                </div>
                                            </div>
                                            <ArrowRight className="w-5 h-5 text-white/30 group-hover:text-violet-400 transition-colors" />
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-white/20" />
                                    <p className="text-white/50 mb-4">ยังไม่มีคอร์ส</p>
                                    <Button asChild className="rounded-xl gap-2">
                                        <Link href="/dashboard/instructor/courses/new">
                                            <Plus className="w-4 h-4" />
                                            สร้างคอร์สแรกของคุณ
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Quick Actions & Status */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <Card className="bg-white/5 border-white/10 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="text-white text-lg">ดำเนินการด่วน</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button asChild variant="ghost" className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 gap-3 h-12 rounded-xl">
                                <Link href="/dashboard/instructor/courses/new">
                                    <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center">
                                        <Plus className="w-4 h-4 text-violet-400" />
                                    </div>
                                    สร้างคอร์สใหม่
                                </Link>
                            </Button>
                            {publishedCourses.length > 0 && (
                                <Button asChild variant="ghost" className="w-full justify-start text-white/70 hover:text-white hover:bg-rose-500/10 gap-3 h-12 rounded-xl group">
                                    <Link href={`/dashboard/instructor/courses/${publishedCourses[0].id}/promote`}>
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500/20 to-pink-500/20 flex items-center justify-center group-hover:from-rose-500/40 group-hover:to-pink-500/40 transition-colors">
                                            <Rocket className="w-4 h-4 text-rose-400" />
                                        </div>
                                        <span className="flex-1 text-left">โปรโมทคอร์ส</span>
                                        <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/30 text-xs">
                                            {pointBalance} แต้ม
                                        </Badge>
                                    </Link>
                                </Button>
                            )}
                            <Button asChild variant="ghost" className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 gap-3 h-12 rounded-xl">
                                <Link href="/dashboard/instructor/analytics">
                                    <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                        <TrendingUp className="w-4 h-4 text-blue-400" />
                                    </div>
                                    ดูสถิติรายได้
                                </Link>
                            </Button>
                            <Button asChild variant="ghost" className="w-full justify-start text-white/70 hover:text-white hover:bg-white/10 gap-3 h-12 rounded-xl">
                                <Link href="/dashboard/instructor/payout">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                        <CreditCard className="w-4 h-4 text-emerald-400" />
                                    </div>
                                    จัดการบัญชีรับเงิน
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Account Status */}
                    <Card className="bg-white/5 border-white/10 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="text-white text-lg flex items-center gap-2">
                                <CreditCard className="w-5 h-5 text-violet-400" />
                                สถานะบัญชี
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {payoutInfo ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                        <span className="text-emerald-400 font-medium">พร้อมรับเงิน</span>
                                    </div>
                                    <div className="p-3 rounded-xl bg-white/5 space-y-2">
                                        <p className="text-xs text-white/50">ธนาคาร</p>
                                        <p className="text-sm text-white">{payoutInfo.bank_name}</p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-white/5 space-y-2">
                                        <p className="text-xs text-white/50">เลขบัญชี</p>
                                        <p className="text-sm text-white font-mono">
                                            ****{payoutInfo.account_number.slice(-4)}
                                        </p>
                                    </div>
                                    <Button asChild variant="outline" size="sm" className="w-full rounded-xl">
                                        <Link href="/dashboard/instructor/payout">
                                            แก้ไขบัญชี
                                        </Link>
                                    </Button>
                                </div>
                            ) : pendingPayout ? (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-amber-400" />
                                        <span className="text-amber-400 font-medium">รอการอนุมัติ</span>
                                    </div>
                                    <p className="text-sm text-white/50">
                                        แอดมินกำลังตรวจสอบบัญชีของคุณ
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="w-5 h-5 text-red-400" />
                                        <span className="text-red-400 font-medium">ยังไม่ได้ตั้งค่า</span>
                                    </div>
                                    <p className="text-sm text-white/50">
                                        เพิ่มบัญชีธนาคารเพื่อรับรายได้
                                    </p>
                                    <Button asChild size="sm" className="w-full rounded-xl">
                                        <Link href="/dashboard/instructor/payout">
                                            เพิ่มบัญชี
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
