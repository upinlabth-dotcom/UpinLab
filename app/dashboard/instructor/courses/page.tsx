import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    BookOpen, Plus, Search, Eye, Users, Star,
    MoreHorizontal, Edit3, Trash2, Play, Clock,
    CheckCircle2, XCircle, BarChart3, ArrowUpRight, Rocket, Coins, Zap
} from 'lucide-react'
import PublishToggleButton from '@/components/instructor/PublishToggleButton'

export default async function InstructorCoursesPage() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Get instructor profile
    const { data: instructorProfile } = await supabase
        .from('instructor_profiles')
        .select('id')
        .eq('user_id', user.id)
        .single()

    if (!instructorProfile) redirect('/dashboard/become-instructor')

    // Fetch instructor points
    const { data: pointsData } = await supabase
        .from('instructor_points')
        .select('balance')
        .eq('instructor_id', instructorProfile.id)
        .single()

    const pointBalance = pointsData?.balance || 0

    // Fetch courses using instructor_profiles.id
    const { data: courses } = await supabase
        .from('courses')
        .select('*')
        .eq('instructor_id', instructorProfile.id)
        .order('created_at', { ascending: false })

    const allCourses = courses || []
    const publishedCourses = allCourses.filter(c => c.status === 'published')
    const draftCourses = allCourses.filter(c => c.status === 'draft')

    const statusConfig: Record<string, { color: string, label: string, icon: typeof CheckCircle2 }> = {
        published: { color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'เผยแพร่แล้ว', icon: CheckCircle2 },
        draft: { color: 'bg-slate-500/20 text-slate-400 border-slate-500/30', label: 'ฉบับร่าง', icon: Clock },
        archived: { color: 'bg-red-500/20 text-red-400 border-red-500/30', label: 'เก็บถาวร', icon: XCircle },
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-7 h-7 text-violet-400" />
                        คอร์สของฉัน
                    </h1>
                    <p className="text-white/50">จัดการและติดตามคอร์สเรียนทั้งหมด</p>
                </div>
                <Button asChild className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white rounded-xl gap-2">
                    <Link href="/dashboard/instructor/courses/new">
                        <Plus className="w-4 h-4" />
                        สร้างคอร์สใหม่
                    </Link>
                </Button>
            </div>

            {/* Stats */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-white/5 border-white/10 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-violet-500/20 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-violet-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{allCourses.length}</p>
                            <p className="text-sm text-white/50">คอร์สทั้งหมด</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-emerald-400">{publishedCourses.length}</p>
                            <p className="text-sm text-white/50">เผยแพร่แล้ว</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-white/5 border-white/10 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
                            <Clock className="w-6 h-6 text-amber-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-amber-400">{draftCourses.length}</p>
                            <p className="text-sm text-white/50">ฉบับร่าง</p>
                        </div>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30 rounded-2xl">
                    <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                            <Coins className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-amber-300">{pointBalance.toLocaleString()}</p>
                            <p className="text-sm text-amber-400/70">Creator Points</p>
                        </div>
                    </CardContent>
                </Card>
            </div>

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
                                        เพิ่มยอดขายด้วยการโปรโมทคอร์ส!
                                    </h3>
                                    <p className="text-sm text-white/60">ใช้ Creator Points โปรโมทคอร์สให้ติดอันดับต้นๆ เพิ่มการมองเห็น 5-10 เท่า</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="px-4 py-2 rounded-xl bg-white/10 text-amber-300 font-bold flex items-center gap-2">
                                    <Coins className="w-4 h-4" />
                                    {pointBalance.toLocaleString()} แต้ม
                                </div>
                                {publishedCourses.length > 0 && (
                                    <Button asChild className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl gap-2 shadow-lg shadow-rose-500/30">
                                        <Link href={`/dashboard/instructor/courses/${publishedCourses[0].id}/promote`}>
                                            <Rocket className="w-4 h-4" />
                                            โปรโมทเลย
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                <Input
                    placeholder="ค้นหาคอร์ส..."
                    className="pl-12 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl h-12"
                />
            </div>

            {/* Course List */}
            {allCourses.length > 0 ? (
                <div className="grid gap-4">
                    {allCourses.map((course) => {
                        const status = statusConfig[course.status] || statusConfig.draft
                        const StatusIcon = status.icon

                        return (
                            <Card key={course.id} className="bg-white/5 border-white/10 rounded-2xl hover:bg-white/10 transition-colors group">
                                <CardContent className="p-0">
                                    <div className="flex flex-col md:flex-row">
                                        {/* Thumbnail */}
                                        <div className="relative w-full md:w-48 h-32 md:h-auto flex-shrink-0">
                                            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-500/20 flex items-center justify-center rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none overflow-hidden">
                                                {course.cover_image ? (
                                                    <img src={course.cover_image} alt={course.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Play className="w-10 h-10 text-violet-400" />
                                                )}
                                            </div>
                                            <Badge className={`absolute top-3 left-3 ${status.color}`}>
                                                <StatusIcon className="w-3 h-3 mr-1" />
                                                {status.label}
                                            </Badge>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 p-5">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-lg font-semibold text-white truncate group-hover:text-violet-300 transition-colors">
                                                        {course.title}
                                                    </h3>
                                                    <p className="text-sm text-white/50 line-clamp-2 mt-1">
                                                        {course.description || 'ไม่มีคำอธิบาย'}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Stats */}
                                            <div className="flex flex-wrap items-center gap-4 mt-4">
                                                <div className="flex items-center gap-1.5 text-white/50">
                                                    <Users className="w-4 h-4" />
                                                    <span className="text-sm">{course.enrolled_count || 0} ผู้เรียน</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-white/50">
                                                    <Eye className="w-4 h-4" />
                                                    <span className="text-sm">{course.view_count || 0} ครั้ง</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-amber-400">
                                                    <Star className="w-4 h-4 fill-current" />
                                                    <span className="text-sm">{course.rating || '-'}</span>
                                                </div>
                                                <div className="text-white/30 text-sm">
                                                    ราคา: ฿{course.price_thb?.toLocaleString() || 0}
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-wrap items-center gap-2 mt-4">
                                                <PublishToggleButton
                                                    courseId={course.id}
                                                    currentStatus={course.status || 'draft'}
                                                />
                                                <Button asChild size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-xl gap-2">
                                                    <Link href={`/dashboard/instructor/courses/${course.id}`}>
                                                        <Edit3 className="w-4 h-4" />
                                                        แก้ไข
                                                    </Link>
                                                </Button>
                                                {course.status === 'published' && (
                                                    <Button asChild size="sm" className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white rounded-xl gap-2">
                                                        <Link href={`/dashboard/instructor/courses/${course.id}/promote`}>
                                                            <Rocket className="w-4 h-4" />
                                                            โปรโมท
                                                        </Link>
                                                    </Button>
                                                )}
                                                <Button asChild size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-xl gap-2">
                                                    <Link href={`/courses/${course.id}`} target="_blank">
                                                        <ArrowUpRight className="w-4 h-4" />
                                                        ดูหน้าคอร์ส
                                                    </Link>
                                                </Button>
                                                <Button size="sm" variant="outline" className="border-white/20 text-white/70 hover:text-white hover:bg-white/10 rounded-xl gap-2">
                                                    <BarChart3 className="w-4 h-4" />
                                                    สถิติ
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            ) : (
                <Card className="bg-white/5 border-white/10 rounded-2xl">
                    <CardContent className="py-16 text-center">
                        <BookOpen className="w-16 h-16 mx-auto mb-4 text-white/20" />
                        <h3 className="text-xl font-semibold text-white mb-2">ยังไม่มีคอร์ส</h3>
                        <p className="text-white/50 mb-6">สร้างคอร์สแรกของคุณและเริ่มสร้างรายได้</p>
                        <Button asChild className="bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white rounded-xl gap-2">
                            <Link href="/dashboard/instructor/courses/new">
                                <Plus className="w-4 h-4" />
                                สร้างคอร์สแรก
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    )
}
