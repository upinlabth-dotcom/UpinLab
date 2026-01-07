'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    ArrowLeft, Coins, Rocket, TrendingUp, Pin, Sparkles,
    Clock, CheckCircle2, AlertCircle, Loader2, Zap, Crown,
    Calendar, Timer, BookOpen
} from 'lucide-react'

interface PromotionType {
    id: string
    slug: string
    name: string
    name_th: string
    description: string
    description_th: string
    point_cost: number
    duration_hours: number
    max_active_per_type: number
    boost_weight: number
    icon: string
    color: string
}

interface ActivePromotion {
    id: string
    promotion_type_id: string
    points_spent: number
    started_at: string
    expires_at: string
    promotion_type: PromotionType
}

interface Course {
    id: string
    title: string
    cover_image: string | null
}

const iconMap: { [key: string]: React.ElementType } = {
    Rocket,
    TrendingUp,
    Pin,
    Sparkles,
}

const colorMap: { [key: string]: string } = {
    rose: 'from-rose-500 to-pink-500',
    blue: 'from-blue-500 to-cyan-500',
    amber: 'from-amber-500 to-orange-500',
    purple: 'from-purple-500 to-violet-500',
}

export default function PromoteCoursePage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter()
    const [courseId, setCourseId] = useState<string>('')
    const [course, setCourse] = useState<Course | null>(null)
    const [instructorId, setInstructorId] = useState<string>('')
    const [pointBalance, setPointBalance] = useState(0)
    const [promotionTypes, setPromotionTypes] = useState<PromotionType[]>([])
    const [activePromotions, setActivePromotions] = useState<ActivePromotion[]>([])
    const [loading, setLoading] = useState(true)
    const [purchasing, setPurchasing] = useState<string | null>(null)
    const [confirmPurchase, setConfirmPurchase] = useState<PromotionType | null>(null)
    const [message, setMessage] = useState({ type: '', text: '' })

    const supabase = createClient()

    useEffect(() => {
        params.then(p => {
            setCourseId(p.id)
            fetchData(p.id)
        })
    }, [params])

    async function fetchData(id: string) {
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                router.push('/login')
                return
            }

            // Get instructor profile
            const { data: instructorProfile } = await supabase
                .from('instructor_profiles')
                .select('id')
                .eq('user_id', user.id)
                .single()

            if (!instructorProfile) {
                router.push('/dashboard/instructor')
                return
            }

            setInstructorId(instructorProfile.id)

            // Fetch course
            const { data: courseData, error: courseError } = await supabase
                .from('courses')
                .select('id, title, cover_image')
                .eq('id', id)
                .eq('instructor_id', instructorProfile.id)
                .single()

            if (courseError || !courseData) {
                router.push('/dashboard/instructor/courses')
                return
            }

            setCourse(courseData)

            // Fetch point balance
            const { data: pointsData } = await supabase
                .from('instructor_points')
                .select('balance')
                .eq('instructor_id', instructorProfile.id)
                .single()

            setPointBalance(pointsData?.balance || 0)

            // Fetch promotion types
            const { data: types } = await supabase
                .from('promotion_types')
                .select('*')
                .eq('is_active', true)
                .order('point_cost', { ascending: true })

            setPromotionTypes(types || [])

            // Fetch active promotions for this course
            const { data: promotions } = await supabase
                .from('course_promotions')
                .select(`
                    *,
                    promotion_type:promotion_types(*)
                `)
                .eq('course_id', id)
                .eq('is_active', true)
                .gt('expires_at', new Date().toISOString())

            setActivePromotions(promotions || [])

        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handlePurchase(promotionType: PromotionType) {
        setPurchasing(promotionType.slug)
        setMessage({ type: '', text: '' })

        try {
            const { data, error } = await supabase.rpc('create_course_promotion', {
                p_course_id: courseId,
                p_instructor_id: instructorId,
                p_promotion_type_slug: promotionType.slug
            })

            if (error) throw error

            const result = data as { success: boolean; error?: string; remaining_balance?: number; expires_at?: string }

            if (result.success) {
                setMessage({ type: 'success', text: `สำเร็จ! คอร์สถูกโปรโมทด้วย "${promotionType.name_th}" แล้ว` })
                setPointBalance(result.remaining_balance || 0)
                // Refresh active promotions
                fetchData(courseId)
            } else {
                setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setPurchasing(null)
            setConfirmPurchase(null)
        }
    }

    function formatDuration(hours: number): string {
        if (hours >= 24) {
            const days = Math.floor(hours / 24)
            return `${days} วัน`
        }
        return `${hours} ชั่วโมง`
    }

    function formatTimeRemaining(expiresAt: string): string {
        const now = new Date()
        const expires = new Date(expiresAt)
        const diffMs = expires.getTime() - now.getTime()

        if (diffMs <= 0) return 'หมดอายุแล้ว'

        const hours = Math.floor(diffMs / (1000 * 60 * 60))
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

        if (hours >= 24) {
            const days = Math.floor(hours / 24)
            const remainingHours = hours % 24
            return `${days} วัน ${remainingHours} ชม.`
        }

        return `${hours} ชม. ${minutes} นาที`
    }

    function getProgressPercent(startedAt: string, expiresAt: string): number {
        const now = new Date().getTime()
        const start = new Date(startedAt).getTime()
        const end = new Date(expiresAt).getTime()
        const total = end - start
        const elapsed = now - start
        return Math.max(0, Math.min(100, 100 - (elapsed / total) * 100))
    }

    function isPromotionActive(slug: string): boolean {
        return activePromotions.some(p => p.promotion_type.slug === slug)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-xl border-b border-white/10">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            asChild
                            className="text-white/70 hover:text-white"
                        >
                            <Link href={`/dashboard/instructor/courses/${courseId}`}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                กลับ
                            </Link>
                        </Button>
                        <div className="h-6 w-px bg-white/20" />
                        <h1 className="text-lg font-semibold text-white truncate max-w-[200px] md:max-w-none">
                            โปรโมทคอร์ส
                        </h1>
                    </div>

                    {/* Point Balance */}
                    <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30">
                        <Coins className="w-5 h-5 text-amber-400" />
                        <span className="text-lg font-bold text-amber-300">{pointBalance.toLocaleString()}</span>
                        <span className="text-sm text-amber-400/70">แต้ม</span>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                {/* Course Info */}
                <div className="mb-8 flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                    {course?.cover_image ? (
                        <img
                            src={course.cover_image}
                            alt={course.title}
                            className="w-20 h-14 object-cover rounded-lg"
                        />
                    ) : (
                        <div className="w-20 h-14 rounded-lg bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-white" />
                        </div>
                    )}
                    <div>
                        <h2 className="text-xl font-bold text-white">{course?.title}</h2>
                        <p className="text-sm text-white/60">เลือกวิธีโปรโมทคอร์สของคุณ</p>
                    </div>
                </div>

                {/* Message */}
                {message.text && (
                    <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
                        message.type === 'success'
                            ? 'bg-emerald-500/20 border border-emerald-500/30 text-emerald-300'
                            : 'bg-red-500/20 border border-red-500/30 text-red-300'
                    }`}>
                        {message.type === 'success' ? (
                            <CheckCircle2 className="w-5 h-5" />
                        ) : (
                            <AlertCircle className="w-5 h-5" />
                        )}
                        {message.text}
                    </div>
                )}

                {/* Active Promotions */}
                {activePromotions.length > 0 && (
                    <div className="mb-8">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <Zap className="w-5 h-5 text-amber-400" />
                            โปรโมชั่นที่ใช้งานอยู่
                        </h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            {activePromotions.map((promo) => {
                                const Icon = iconMap[promo.promotion_type.icon] || Sparkles
                                const gradient = colorMap[promo.promotion_type.color] || 'from-rose-500 to-pink-500'
                                const progress = getProgressPercent(promo.started_at, promo.expires_at)

                                return (
                                    <Card key={promo.id} className="bg-white/5 border-white/10 overflow-hidden">
                                        <div className={`h-1 bg-gradient-to-r ${gradient}`} style={{ width: `${progress}%` }} />
                                        <CardContent className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                                                    <Icon className="w-6 h-6 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold text-white">{promo.promotion_type.name_th}</p>
                                                    <div className="flex items-center gap-2 text-sm text-white/60">
                                                        <Timer className="w-3.5 h-3.5" />
                                                        <span>เหลือ {formatTimeRemaining(promo.expires_at)}</span>
                                                    </div>
                                                </div>
                                                <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                                                    Active
                                                </Badge>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Promotion Types */}
                <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        <Crown className="w-5 h-5 text-rose-400" />
                        เลือกแพ็คเกจโปรโมท
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                        {promotionTypes.map((type) => {
                            const Icon = iconMap[type.icon] || Sparkles
                            const gradient = colorMap[type.color] || 'from-rose-500 to-pink-500'
                            const isActive = isPromotionActive(type.slug)
                            const canAfford = pointBalance >= type.point_cost
                            const isPurchasing = purchasing === type.slug

                            return (
                                <Card
                                    key={type.id}
                                    className={`bg-white/5 border-white/10 overflow-hidden transition-all duration-200 ${
                                        isActive ? 'opacity-60' : canAfford ? 'hover:bg-white/10 hover:border-white/20' : 'opacity-50'
                                    }`}
                                >
                                    <CardContent className="p-6">
                                        <div className="flex items-start gap-4">
                                            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                                                <Icon className="w-7 h-7 text-white" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h4 className="font-bold text-lg text-white">{type.name_th}</h4>
                                                    {isActive && (
                                                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                                                            ใช้งานอยู่
                                                        </Badge>
                                                    )}
                                                </div>
                                                <p className="text-sm text-white/60 mb-3">{type.description_th}</p>

                                                <div className="flex items-center gap-4 mb-4">
                                                    <div className="flex items-center gap-1.5 text-sm">
                                                        <Coins className="w-4 h-4 text-amber-400" />
                                                        <span className="font-bold text-amber-300">{type.point_cost}</span>
                                                        <span className="text-white/40">แต้ม</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-sm text-white/60">
                                                        <Clock className="w-4 h-4" />
                                                        <span>{formatDuration(type.duration_hours)}</span>
                                                    </div>
                                                </div>

                                                <Button
                                                    onClick={() => setConfirmPurchase(type)}
                                                    disabled={isActive || !canAfford || isPurchasing}
                                                    className={`w-full ${
                                                        isActive
                                                            ? 'bg-white/10 text-white/40'
                                                            : canAfford
                                                                ? `bg-gradient-to-r ${gradient} text-white hover:opacity-90`
                                                                : 'bg-white/10 text-white/40'
                                                    }`}
                                                >
                                                    {isPurchasing ? (
                                                        <>
                                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                            กำลังซื้อ...
                                                        </>
                                                    ) : isActive ? (
                                                        'ใช้งานอยู่แล้ว'
                                                    ) : !canAfford ? (
                                                        'แต้มไม่เพียงพอ'
                                                    ) : (
                                                        <>
                                                            <Zap className="w-4 h-4 mr-2" />
                                                            ซื้อแพ็คเกจนี้
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </div>

                {/* How to Earn Points */}
                <Card className="mt-8 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
                    <CardHeader>
                        <CardTitle className="text-white flex items-center gap-2">
                            <Coins className="w-5 h-5 text-amber-400" />
                            วิธีรับ Creator Points
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="text-white/70 space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            </div>
                            <span>ได้รับแต้มจากยอดขายคอร์ส (5% ของราคา)</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                            </div>
                            <span>โบนัสจากรีวิวดี (4-5 ดาว)</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                            </div>
                            <span>โบนัสจาก Completion Rate สูง</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
                                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                            </div>
                            <span>แอดมินให้โบนัสพิเศษ</span>
                        </div>
                    </CardContent>
                </Card>
            </main>

            {/* Purchase Confirmation Dialog */}
            <AlertDialog open={!!confirmPurchase} onOpenChange={() => setConfirmPurchase(null)}>
                <AlertDialogContent className="bg-slate-800 border-white/10">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="text-white">ยืนยันการซื้อโปรโมชั่น</AlertDialogTitle>
                        <AlertDialogDescription className="text-white/60">
                            {confirmPurchase && (
                                <div className="space-y-4 mt-4">
                                    <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                                        <p className="font-semibold text-white mb-1">{confirmPurchase.name_th}</p>
                                        <p className="text-sm">{confirmPurchase.description_th}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>ค่าใช้จ่าย</span>
                                        <span className="flex items-center gap-1 text-amber-300 font-bold">
                                            <Coins className="w-4 h-4" />
                                            {confirmPurchase.point_cost} แต้ม
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>ระยะเวลา</span>
                                        <span className="text-white">{formatDuration(confirmPurchase.duration_hours)}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>แต้มคงเหลือหลังซื้อ</span>
                                        <span className="text-emerald-400 font-bold">
                                            {(pointBalance - confirmPurchase.point_cost).toLocaleString()} แต้ม
                                        </span>
                                    </div>
                                </div>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="bg-white/5 border-white/10 text-white hover:bg-white/10">
                            ยกเลิก
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => confirmPurchase && handlePurchase(confirmPurchase)}
                            className="bg-gradient-to-r from-rose-500 to-pink-500 text-white"
                        >
                            {purchasing ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Zap className="w-4 h-4 mr-2" />
                            )}
                            ยืนยันซื้อ
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
