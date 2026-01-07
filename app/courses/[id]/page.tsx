import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
    ArrowLeft, Play, Clock, Users, Star, CheckCircle,
    Lock, Youtube, BookOpen, Zap, User, Crown, Sparkles
} from 'lucide-react'

// Role hierarchy for access check
const ROLE_HIERARCHY: Record<string, number> = {
    'guest': 0,
    'member': 1,
    'diamond': 2,
    'admin': 3,
    'super_admin': 4,
}

function hasRoleAccess(userRole: string, requiredRole: string): boolean {
    const userLevel = ROLE_HIERARCHY[userRole] || 0
    const requiredLevel = ROLE_HIERARCHY[requiredRole] || 0
    return userLevel >= requiredLevel
}

export default async function CourseDetailPage({
    params
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const supabase = await createClient()

    // Get current user
    const { data: { user } } = await supabase.auth.getUser()

    // Fetch user profile for role
    let userRole = 'guest'
    if (user) {
        const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single()
        userRole = profile?.role || 'guest'
    }

    // Fetch course
    const { data: course, error } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !course) {
        console.error('Course fetch error:', error)
        notFound()
    }

    // Fetch instructor profile separately
    let instructorData = null
    if (course.instructor_id) {
        const { data: instructor } = await supabase
            .from('instructor_profiles')
            .select('*, profiles:user_id(full_name, avatar_url)')
            .eq('id', course.instructor_id)
            .single()
        instructorData = instructor
    }

    // Fetch lessons
    const { data: lessons } = await supabase
        .from('lessons')
        .select('*')
        .eq('course_id', id)
        .order('order_index', { ascending: true })

    // Check enrollment status
    let isEnrolled = false
    if (user) {
        const { data: enrollment } = await supabase
            .from('enrollments')
            .select('id')
            .eq('user_id', user.id)
            .eq('course_id', id)
            .single()

        isEnrolled = !!enrollment
    }

    const instructorName = (instructorData as any)?.profiles?.full_name || 'ผู้สอน'
    const instructorAvatar = (instructorData as any)?.profiles?.avatar_url
    const instructorInitials = instructorName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

    const totalLessons = lessons?.length || 0

    // Hybrid Model Logic
    // Note: if required_role is null/guest, course is public (but may still have a price)
    const courseRequiredRole = course.required_role || 'guest'
    const isPremiumCourse = courseRequiredRole === 'member' || courseRequiredRole === 'diamond'
    const hasRoleBasedAccess = isPremiumCourse ? hasRoleAccess(userRole, courseRequiredRole) : false

    // A course is "free" only if:
    // 1. is_free = true, OR
    // 2. price = 0 AND it's NOT a premium course (premium courses require subscription, not free access)
    const isFree = course.is_free || (!isPremiumCourse && (course.price_thb === 0 || course.price_thb === null))

    // Calculate price for user
    let displayPrice = course.price_thb || 0
    let originalPrice = course.price_thb || 0
    let discountPercent = 0

    // Member buying Diamond course gets 50% off
    if (userRole === 'member' && courseRequiredRole === 'diamond' && !hasRoleBasedAccess) {
        discountPercent = 50
        displayPrice = Math.round(originalPrice * 0.5)
    }

    // Determine access type:
    // 1. isEnrolled - user already enrolled (highest priority)
    // 2. isFree - course is free for everyone
    // 3. hasRoleBasedAccess - user's subscription includes this course
    // 4. needsToPurchase - user needs to buy or upgrade
    const canAccessWithRole = hasRoleBasedAccess && !isFree // Has subscription access (Member/Diamond)
    const needsToPurchase = !isEnrolled && !isFree && !hasRoleBasedAccess

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30">
            {/* Navigation */}
            <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link
                        href="/courses"
                        className="flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span className="text-sm font-medium">กลับ</span>
                    </Link>
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                            <Zap className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-slate-800">UPIN LAB</span>
                    </Link>
                    {user ? (
                        <Button asChild variant="ghost" size="sm" className="rounded-xl">
                            <Link href="/dashboard">
                                <User className="w-4 h-4 mr-2" />
                                Dashboard
                            </Link>
                        </Button>
                    ) : (
                        <Button asChild size="sm" className="rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white">
                            <Link href="/login">เข้าสู่ระบบ</Link>
                        </Button>
                    )}
                </div>
            </nav>

            <main className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Cover Image / Video */}
                        <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 shadow-xl">
                            {course.preview_video_url ? (
                                <iframe
                                    src={course.preview_video_url}
                                    className="w-full h-full"
                                    allowFullScreen
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                />
                            ) : course.cover_image ? (
                                <img
                                    src={course.cover_image}
                                    alt={course.title}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                                    <Play className="w-16 h-16 text-white/80" />
                                </div>
                            )}
                        </div>

                        {/* Course Info */}
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                {isFree ? (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                        ฟรี
                                    </Badge>
                                ) : courseRequiredRole === 'diamond' ? (
                                    <Badge className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white border-0">
                                        <Crown className="w-3 h-3 mr-1" />
                                        Diamond
                                    </Badge>
                                ) : courseRequiredRole === 'member' ? (
                                    <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
                                        <Star className="w-3 h-3 mr-1" />
                                        Member
                                    </Badge>
                                ) : (
                                    <Badge className="bg-slate-100 text-slate-700 border-slate-200">
                                        ทั่วไป
                                    </Badge>
                                )}
                                {hasRoleBasedAccess && (
                                    <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        มีสิทธิ์เข้าถึง
                                    </Badge>
                                )}
                                <Badge variant="outline" className="text-slate-500">
                                    <BookOpen className="w-3 h-3 mr-1" />
                                    {totalLessons} บทเรียน
                                </Badge>
                            </div>

                            <h1 className="text-3xl font-bold text-slate-800 mb-4">
                                {course.title}
                            </h1>

                            {course.description && (
                                <p className="text-slate-600 leading-relaxed mb-6">
                                    {course.description}
                                </p>
                            )}

                            {/* Instructor */}
                            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl">
                                <Avatar className="h-12 w-12 ring-2 ring-rose-500/20">
                                    <AvatarImage src={instructorAvatar} alt={instructorName} />
                                    <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white font-bold">
                                        {instructorInitials}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="text-sm text-slate-500">สอนโดย</p>
                                    <p className="font-semibold text-slate-800">{instructorName}</p>
                                </div>
                            </div>
                        </div>

                        {/* Lessons */}
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <div className="p-5 border-b border-slate-100">
                                <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-rose-500" />
                                    เนื้อหาคอร์ส
                                </h2>
                                <p className="text-sm text-slate-500 mt-1">
                                    {totalLessons} บทเรียน
                                </p>
                            </div>

                            {lessons && lessons.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {lessons.map((lesson, index) => (
                                        <div
                                            key={lesson.id}
                                            className="flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-semibold">
                                                {index + 1}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-slate-800 truncate">
                                                    {lesson.title}
                                                </p>
                                                {lesson.video_url && (
                                                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                                                        <Youtube className="w-3 h-3 text-red-500" />
                                                        <span>วิดีโอ</span>
                                                    </div>
                                                )}
                                            </div>
                                            {/* Lock icon - show if no access */}
                                            {!isEnrolled && !isFree && !hasRoleBasedAccess && (
                                                <Lock className="w-4 h-4 text-slate-400" />
                                            )}
                                            {/* Play icon - show if has access */}
                                            {(isEnrolled || isFree || hasRoleBasedAccess) && lesson.video_url && (
                                                <Play className="w-4 h-4 text-rose-500" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center">
                                    <BookOpen className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                                    <p className="text-slate-500">ยังไม่มีบทเรียน</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-24 space-y-4">
                            {/* Price Card */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                {/* Price Display - Priority: Enrolled > RoleAccess > Free > NeedsPurchase */}
                                {isEnrolled ? (
                                    // Already enrolled
                                    <div className="text-center mb-6">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 mb-2">
                                            <CheckCircle className="w-4 h-4" />
                                            <span className="font-semibold">ลงทะเบียนแล้ว</span>
                                        </div>
                                        <p className="text-sm text-slate-500">เข้าเรียนได้ทันที</p>
                                    </div>
                                ) : canAccessWithRole ? (
                                    // Has subscription access (Member/Diamond)
                                    <div className="text-center mb-6">
                                        <p className="text-3xl font-bold text-emerald-600">ฟรี</p>
                                        <p className="text-sm text-emerald-600 mt-1">
                                            <Sparkles className="w-3 h-3 inline mr-1" />
                                            สิทธิ์ {userRole === 'diamond' ? 'Diamond' : 'Member'}
                                        </p>
                                    </div>
                                ) : isFree ? (
                                    // Free course for everyone - prominent styling
                                    <div className="text-center mb-6">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white mb-3">
                                            <Sparkles className="w-4 h-4" />
                                            <span className="font-bold">คอร์สฟรี</span>
                                        </div>
                                        <p className="text-3xl font-bold text-emerald-600">฿0</p>
                                        <p className="text-sm text-slate-500 mt-1">เรียนได้ทันทีไม่มีค่าใช้จ่าย</p>
                                    </div>
                                ) : isPremiumCourse && !hasRoleBasedAccess ? (
                                    // Premium course - needs subscription upgrade
                                    <div className="text-center mb-6">
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-violet-500 to-purple-500 text-white mb-3">
                                            <Crown className="w-4 h-4" />
                                            <span className="font-bold">คอร์ส {courseRequiredRole === 'diamond' ? 'Diamond' : 'Member'}</span>
                                        </div>
                                        <p className="text-lg font-semibold text-slate-800">ต้องอัปเกรดสิทธิ์</p>
                                        <p className="text-sm text-slate-500 mt-1">
                                            สมัคร {courseRequiredRole === 'diamond' ? 'Diamond' : 'Member'} เพื่อเข้าถึง
                                        </p>
                                        {displayPrice > 0 && (
                                            <div className="mt-3 p-2 rounded-lg bg-slate-100">
                                                <p className="text-xs text-slate-500">หรือซื้อรายคอร์ส</p>
                                                <p className="text-lg font-bold text-slate-700">฿{displayPrice.toLocaleString()}</p>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    // Needs to purchase (non-premium course with price)
                                    <div className="text-center mb-6">
                                        {discountPercent > 0 && (
                                            <div className="mb-2">
                                                <span className="text-sm text-slate-400 line-through">
                                                    ฿{originalPrice.toLocaleString()}
                                                </span>
                                                <Badge className="ml-2 bg-rose-500 text-white">
                                                    -{discountPercent}%
                                                </Badge>
                                            </div>
                                        )}
                                        <p className="text-3xl font-bold text-slate-800">
                                            ฿{displayPrice.toLocaleString()}
                                        </p>
                                        <p className="text-sm text-slate-500 mt-1">ชำระครั้งเดียว</p>
                                        {discountPercent > 0 && (
                                            <p className="text-xs text-rose-500 mt-1">
                                                ส่วนลดสำหรับสมาชิก Member
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Action Button */}
                                {isEnrolled ? (
                                    <Button asChild className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white h-12">
                                        <Link href={`/dashboard/courses/${course.id}`}>
                                            <Play className="w-4 h-4 mr-2" />
                                            เข้าเรียน
                                        </Link>
                                    </Button>
                                ) : canAccessWithRole ? (
                                    // Has subscription - can enroll for free
                                    <Button asChild className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white h-12">
                                        <Link href={`/courses/${course.id}/checkout`}>
                                            <Sparkles className="w-4 h-4 mr-2" />
                                            เริ่มเรียน (สิทธิ์ {userRole === 'diamond' ? 'Diamond' : 'Member'})
                                        </Link>
                                    </Button>
                                ) : isFree ? (
                                    // Free course
                                    <>
                                        <Button asChild className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white h-12">
                                            <Link href={user ? `/courses/${course.id}/checkout` : '/login'}>
                                                <CheckCircle className="w-4 h-4 mr-2" />
                                                {user ? 'เริ่มเรียนคอร์สนี้ฟรี' : 'เข้าสู่ระบบเพื่อเรียน'}
                                            </Link>
                                        </Button>
                                        {/* Suggest packages for free course viewers */}
                                        <div className="mt-4 p-3 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200">
                                            <p className="text-xs text-violet-700 text-center mb-2">
                                                <Crown className="w-3 h-3 inline mr-1" />
                                                สนใจเข้าถึงคอร์สพรีเมียมทั้งหมด?
                                            </p>
                                            <Button asChild variant="ghost" size="sm" className="w-full text-violet-700 hover:bg-violet-100">
                                                <Link href="/pricing">
                                                    ดูแพ็กเกจสมาชิก
                                                </Link>
                                            </Button>
                                        </div>
                                    </>
                                ) : isPremiumCourse && !hasRoleBasedAccess ? (
                                    // Premium course - show upgrade button prominently
                                    <>
                                        <Button asChild className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-purple-500 text-white h-12">
                                            <Link href="/pricing">
                                                <Crown className="w-4 h-4 mr-2" />
                                                อัปเกรดสิทธิ์ {courseRequiredRole === 'diamond' ? 'Diamond' : 'Member'}
                                            </Link>
                                        </Button>
                                        {displayPrice > 0 && (
                                            <Button asChild variant="outline" className="w-full rounded-xl h-10 mt-2">
                                                <Link href={user ? `/courses/${course.id}/checkout` : '/login'}>
                                                    {user ? `ซื้อรายคอร์ส ฿${displayPrice.toLocaleString()}` : 'เข้าสู่ระบบเพื่อซื้อ'}
                                                </Link>
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    // Need to purchase (non-premium)
                                    <Button asChild className="w-full rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white h-12">
                                        <Link href={user ? `/courses/${course.id}/checkout` : '/login'}>
                                            {user ? 'ซื้อคอร์สนี้' : 'เข้าสู่ระบบเพื่อซื้อ'}
                                        </Link>
                                    </Button>
                                )}

                                {/* Upgrade suggestion for guests viewing premium course */}
                                {!user && isPremiumCourse && (
                                    <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200">
                                        <p className="text-xs text-amber-700 text-center">
                                            <Crown className="w-3 h-3 inline mr-1" />
                                            สมัคร {courseRequiredRole === 'diamond' ? 'Diamond' : 'Member'} เพื่อเข้าถึงคอร์สนี้ฟรี
                                        </p>
                                        <Button asChild variant="ghost" size="sm" className="w-full mt-2 text-amber-700 hover:bg-amber-100">
                                            <Link href="/pricing">
                                                ดูแพ็กเกจ
                                            </Link>
                                        </Button>
                                    </div>
                                )}

                                {/* Upgrade suggestion for guest logged in but no subscription */}
                                {user && userRole === 'guest' && isPremiumCourse && (
                                    <div className="mt-4 p-3 rounded-xl bg-violet-50 border border-violet-200">
                                        <p className="text-xs text-violet-700 text-center">
                                            <Crown className="w-3 h-3 inline mr-1" />
                                            อัปเกรดเป็น {courseRequiredRole === 'diamond' ? 'Diamond' : 'Member'} เพื่อเข้าถึงคอร์สนี้ฟรี
                                        </p>
                                        <Button asChild variant="ghost" size="sm" className="w-full mt-2 text-violet-700 hover:bg-violet-100">
                                            <Link href="/pricing">
                                                ดูแพ็กเกจ
                                            </Link>
                                        </Button>
                                    </div>
                                )}

                                {/* Upgrade suggestion for member viewing diamond course */}
                                {user && userRole === 'member' && courseRequiredRole === 'diamond' && !isEnrolled && (
                                    <div className="mt-4 p-3 rounded-xl bg-cyan-50 border border-cyan-200">
                                        <p className="text-xs text-cyan-700 text-center">
                                            <Crown className="w-3 h-3 inline mr-1" />
                                            อัปเกรดเป็น Diamond เพื่อเข้าถึงคอร์สนี้ฟรี
                                        </p>
                                        <Button asChild variant="ghost" size="sm" className="w-full mt-2 text-cyan-700 hover:bg-cyan-100">
                                            <Link href="/pricing">
                                                อัปเกรดเลย
                                            </Link>
                                        </Button>
                                    </div>
                                )}

                                {/* Features */}
                                <div className="mt-6 space-y-3">
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <span>เข้าถึงได้ตลอดชีพ</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <span>{totalLessons} บทเรียน</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-600">
                                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                                        <span>เรียนจากทุกอุปกรณ์</span>
                                    </div>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4">
                                <div className="grid grid-cols-3 divide-x divide-slate-100">
                                    <div className="text-center px-2">
                                        <p className="text-lg font-bold text-slate-800">
                                            {course.enrolled_count || 0}
                                        </p>
                                        <p className="text-xs text-slate-500">ผู้เรียน</p>
                                    </div>
                                    <div className="text-center px-2">
                                        <p className="text-lg font-bold text-slate-800">
                                            {totalLessons}
                                        </p>
                                        <p className="text-xs text-slate-500">บทเรียน</p>
                                    </div>
                                    <div className="text-center px-2">
                                        <div className="flex items-center justify-center gap-1">
                                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                                            <span className="text-lg font-bold text-slate-800">
                                                {course.rating || '-'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500">คะแนน</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
