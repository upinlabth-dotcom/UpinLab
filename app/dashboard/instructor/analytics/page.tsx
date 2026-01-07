import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    BarChart3, TrendingUp, DollarSign, Users,
    Eye, ShoppingCart, ArrowUp, ArrowDown,
    Calendar, BookOpen
} from 'lucide-react'

export default async function InstructorAnalyticsPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Fetch courses
    const { data: courses } = await supabase
        .from('courses')
        .select('*')
        .eq('instructor_id', user.id)

    const allCourses = courses || []

    // Calculate stats
    const totalStudents = allCourses.reduce((sum, c) => sum + (c.enrolled_count || 0), 0)
    const totalViews = allCourses.reduce((sum, c) => sum + (c.view_count || 0), 0)
    const totalRevenue = allCourses.reduce((sum, c) => sum + ((c.price_thb || 0) * (c.enrolled_count || 0)), 0)

    // Mock monthly data
    const monthlyData = [
        { month: 'ม.ค.', revenue: 12500, students: 5 },
        { month: 'ก.พ.', revenue: 18000, students: 8 },
        { month: 'มี.ค.', revenue: 22000, students: 12 },
        { month: 'เม.ย.', revenue: 15000, students: 6 },
        { month: 'พ.ค.', revenue: 28000, students: 15 },
        { month: 'มิ.ย.', revenue: 35000, students: 18 },
    ]

    // Mock top courses
    const topCourses = allCourses
        .sort((a, b) => (b.enrolled_count || 0) - (a.enrolled_count || 0))
        .slice(0, 5)

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <BarChart3 className="w-7 h-7 text-violet-400" />
                    สถิติและรายได้
                </h1>
                <p className="text-white/50">ติดตามผลประกอบการของคุณ</p>
            </div>

            {/* Main Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-500/20 rounded-2xl">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                                <DollarSign className="w-6 h-6 text-emerald-400" />
                            </div>
                            <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 gap-1">
                                <ArrowUp className="w-3 h-3" />
                                +12%
                            </Badge>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">
                            ฿{totalRevenue.toLocaleString()}
                        </p>
                        <p className="text-sm text-white/50">รายได้รวม</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-violet-500/20 to-purple-500/10 border-violet-500/20 rounded-2xl">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center">
                                <Users className="w-6 h-6 text-violet-400" />
                            </div>
                            <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30 gap-1">
                                <ArrowUp className="w-3 h-3" />
                                +8%
                            </Badge>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{totalStudents}</p>
                        <p className="text-sm text-white/50">ผู้เรียนทั้งหมด</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 border-blue-500/20 rounded-2xl">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                                <Eye className="w-6 h-6 text-blue-400" />
                            </div>
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 gap-1">
                                <ArrowUp className="w-3 h-3" />
                                +25%
                            </Badge>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">{totalViews.toLocaleString()}</p>
                        <p className="text-sm text-white/50">ยอดเข้าชม</p>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 border-amber-500/20 rounded-2xl">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                                <ShoppingCart className="w-6 h-6 text-amber-400" />
                            </div>
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">
                            {totalStudents > 0 && totalViews > 0
                                ? ((totalStudents / totalViews) * 100).toFixed(1)
                                : '0'}%
                        </p>
                        <p className="text-sm text-white/50">อัตรา Conversion</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Revenue Chart */}
                <div className="lg:col-span-2">
                    <Card className="bg-white/5 border-white/10 rounded-2xl h-full">
                        <CardHeader>
                            <CardTitle className="text-white flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-violet-400" />
                                รายได้รายเดือน
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {monthlyData.map((data, index) => (
                                    <div key={index} className="flex items-center gap-4">
                                        <span className="w-12 text-sm text-white/50">{data.month}</span>
                                        <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-lg flex items-center justify-end pr-2"
                                                style={{ width: `${(data.revenue / 40000) * 100}%` }}
                                            >
                                                <span className="text-xs text-white font-medium">
                                                    ฿{data.revenue.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Top Courses */}
                <Card className="bg-white/5 border-white/10 rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-violet-400" />
                            คอร์สยอดนิยม
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {topCourses.length > 0 ? (
                            <div className="space-y-3">
                                {topCourses.map((course, index) => (
                                    <div key={course.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                                            index === 0 ? 'bg-amber-500/20 text-amber-400' :
                                            index === 1 ? 'bg-slate-400/20 text-slate-300' :
                                            index === 2 ? 'bg-orange-600/20 text-orange-400' :
                                            'bg-white/5 text-white/50'
                                        }`}>
                                            {index + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-white truncate">{course.title}</p>
                                            <p className="text-xs text-white/50">{course.enrolled_count || 0} ผู้เรียน</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <BookOpen className="w-10 h-10 mx-auto mb-2 text-white/20" />
                                <p className="text-white/50 text-sm">ยังไม่มีข้อมูล</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <Card className="bg-white/5 border-white/10 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-violet-400" />
                        กิจกรรมล่าสุด
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {[
                            { type: 'sale', text: 'มีผู้ซื้อคอร์ส "AI Automation 101"', time: '5 นาทีที่แล้ว', amount: '+฿1,990' },
                            { type: 'review', text: 'ได้รับรีวิว 5 ดาวจากคอร์ส "ChatGPT Mastery"', time: '1 ชั่วโมงที่แล้ว' },
                            { type: 'sale', text: 'มีผู้ซื้อคอร์ส "No-Code Development"', time: '3 ชั่วโมงที่แล้ว', amount: '+฿2,490' },
                            { type: 'milestone', text: 'คอร์ส "AI Automation 101" มีผู้เรียนครบ 100 คน!', time: '1 วันที่แล้ว' },
                        ].map((activity, index) => (
                            <div key={index} className="flex items-center gap-4 p-4 rounded-xl bg-white/5">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                    activity.type === 'sale' ? 'bg-emerald-500/20' :
                                    activity.type === 'review' ? 'bg-amber-500/20' :
                                    'bg-violet-500/20'
                                }`}>
                                    {activity.type === 'sale' ? (
                                        <DollarSign className="w-5 h-5 text-emerald-400" />
                                    ) : activity.type === 'review' ? (
                                        <BarChart3 className="w-5 h-5 text-amber-400" />
                                    ) : (
                                        <TrendingUp className="w-5 h-5 text-violet-400" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-white">{activity.text}</p>
                                    <p className="text-xs text-white/40">{activity.time}</p>
                                </div>
                                {activity.amount && (
                                    <span className="text-emerald-400 font-medium">{activity.amount}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
