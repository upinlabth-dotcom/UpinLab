'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Badge } from '@/components/ui/badge'
import {
    ArrowLeft, CreditCard, Coins, Wallet, Upload, Loader2,
    CheckCircle2, AlertCircle, BookOpen, Zap, ShieldCheck, Crown, Sparkles
} from 'lucide-react'

interface Course {
    id: string
    title: string
    description: string | null
    cover_image: string | null
    price_thb: number
    price_coin: number
    is_free: boolean
    required_role: string | null
    enrolled_count?: number
}

// Role hierarchy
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

export default function CourseCheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter()
    const [courseId, setCourseId] = useState<string>('')
    const [course, setCourse] = useState<Course | null>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [walletBalance, setWalletBalance] = useState(0)
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'coin'>('cash')
    const [slipFile, setSlipFile] = useState<File | null>(null)
    const [slipPreview, setSlipPreview] = useState<string>('')
    const [message, setMessage] = useState({ type: '', text: '' })
    const [isEnrolled, setIsEnrolled] = useState(false)
    const [userRole, setUserRole] = useState<string>('guest')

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

            // Fetch user profile for role
            const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single()

            setUserRole(profile?.role || 'guest')

            // Fetch course
            const { data: courseData, error: courseError } = await supabase
                .from('courses')
                .select('*')
                .eq('id', id)
                .single()

            if (courseError || !courseData) {
                router.push('/courses')
                return
            }

            setCourse(courseData)

            // Check if already enrolled
            const { data: enrollment } = await supabase
                .from('enrollments')
                .select('id')
                .eq('user_id', user.id)
                .eq('course_id', id)
                .single()

            if (enrollment) {
                setIsEnrolled(true)
            }

            // Fetch wallet balance
            const { data: wallet } = await supabase
                .from('wallets')
                .select('balance')
                .eq('user_id', user.id)
                .single()

            setWalletBalance(wallet?.balance || 0)

        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    function handleSlipChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (file) {
            setSlipFile(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setSlipPreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    async function handlePayWithCoin(finalCoinPrice: number) {
        if (!course) return

        setSubmitting(true)
        setMessage({ type: '', text: '' })

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('กรุณาเข้าสู่ระบบ')

            if (walletBalance < finalCoinPrice) {
                setMessage({ type: 'error', text: 'Coin ไม่เพียงพอ กรุณาเติมเงินก่อน' })
                setSubmitting(false)
                return
            }

            // Deduct coins from wallet
            const { error: walletError } = await supabase.rpc('deduct_wallet_balance', {
                p_user_id: user.id,
                p_amount: finalCoinPrice,
                p_description: `ซื้อคอร์ส: ${course.title}`,
                p_reference_type: 'course_purchase',
                p_reference_id: course.id
            })

            if (walletError) {
                // Try manual deduction
                const { data: wallet } = await supabase
                    .from('wallets')
                    .select('id, balance')
                    .eq('user_id', user.id)
                    .single()

                if (!wallet || wallet.balance < finalCoinPrice) {
                    throw new Error('Coin ไม่เพียงพอ')
                }

                await supabase
                    .from('wallets')
                    .update({
                        balance: wallet.balance - finalCoinPrice,
                        total_spent: wallet.balance + finalCoinPrice
                    })
                    .eq('id', wallet.id)

                await supabase
                    .from('wallet_transactions')
                    .insert({
                        wallet_id: wallet.id,
                        user_id: user.id,
                        type: 'purchase',
                        amount: -finalCoinPrice,
                        balance_after: wallet.balance - finalCoinPrice,
                        description: `ซื้อคอร์ส: ${course.title}`,
                        reference_type: 'course',
                        reference_id: course.id
                    })
            }

            // Create enrollment
            await supabase
                .from('enrollments')
                .insert({
                    user_id: user.id,
                    course_id: course.id
                })

            // Update course enrolled_count
            await supabase
                .from('courses')
                .update({ enrolled_count: (course.enrolled_count || 0) + 1 })
                .eq('id', course.id)

            setMessage({ type: 'success', text: 'ซื้อคอร์สสำเร็จ! กำลังพาไปหน้าเรียน...' })

            setTimeout(() => {
                router.push(`/dashboard/courses/${course.id}`)
            }, 1500)

        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setSubmitting(false)
        }
    }

    async function handlePayWithCash(finalPrice: number, origPrice: number) {
        if (!course || !slipFile) {
            setMessage({ type: 'error', text: 'กรุณาอัปโหลดสลิปการโอนเงิน' })
            return
        }

        setSubmitting(true)
        setMessage({ type: '', text: '' })

        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('กรุณาเข้าสู่ระบบ')

            // Upload slip - try multiple buckets
            const fileExt = slipFile.name.split('.').pop()
            const fileName = `slips/${user.id}-${Date.now()}.${fileExt}`

            let publicUrl = ''
            let uploadSuccess = false
            const bucketsToTry = ['payments', 'payment-slips', 'slips']

            for (const bucket of bucketsToTry) {
                const uploadResult = await supabase.storage
                    .from(bucket)
                    .upload(fileName, slipFile)

                if (!uploadResult.error) {
                    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName)
                    publicUrl = data.publicUrl
                    uploadSuccess = true
                    console.log(`Upload success to bucket: ${bucket}`)
                    break
                } else {
                    console.log(`Failed to upload to ${bucket}:`, uploadResult.error.message)
                }
            }

            // If all uploads fail, convert to base64 and store in slip_url directly
            if (!uploadSuccess) {
                console.warn('All bucket uploads failed, using base64 fallback')
                // Convert file to base64
                const reader = new FileReader()
                publicUrl = await new Promise((resolve) => {
                    reader.onloadend = () => resolve(reader.result as string)
                    reader.readAsDataURL(slipFile)
                })
            }

            // Create order for course purchase with discounted price
            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    package_type: 'course',
                    amount: finalPrice,
                    original_amount: origPrice,
                    discount_amount: origPrice - finalPrice,
                    slip_url: publicUrl,
                    status: 'pending',
                    payment_method: 'bank_transfer',
                    submitted_at: new Date().toISOString()
                })
                .select()
                .single()

            if (orderError) {
                console.error('Order error:', orderError)
                throw new Error('ไม่สามารถสร้างคำสั่งซื้อได้')
            }

            // Create order item with course_id
            const { error: itemError } = await supabase
                .from('order_items')
                .insert({
                    order_id: order.id,
                    product_type: 'course',
                    product_id: course.id,
                    product_title: course.title,
                    quantity: 1,
                    unit_price_thb: finalPrice,
                    subtotal_thb: finalPrice
                })

            if (itemError) {
                console.error('Order item error:', itemError)
            }

            // Show success message first
            setMessage({ type: 'success', text: '✅ ส่งสลิปสำเร็จ! กรุณารอแอดมินตรวจสอบ กำลังพาไปหน้า Dashboard...' })

            // Redirect to dashboard after showing message
            setTimeout(() => {
                router.push('/dashboard?slip_submitted=true')
            }, 2000)

        } catch (error: any) {
            console.error('Payment error:', error)
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30">
                <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
            </div>
        )
    }

    if (!course) {
        return null
    }

    // Handle free courses - auto enroll
    async function handleFreeEnroll() {
        if (!course) return

        setSubmitting(true)
        try {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) throw new Error('กรุณาเข้าสู่ระบบ')

            // Create enrollment directly
            const { error: enrollError } = await supabase
                .from('enrollments')
                .insert({
                    user_id: user.id,
                    course_id: course.id
                })

            if (enrollError) {
                console.error('Enroll error:', enrollError)
                throw new Error('ไม่สามารถลงทะเบียนได้')
            }

            // Redirect to course page
            router.push(`/dashboard/courses/${course.id}`)
        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
            setSubmitting(false)
        }
    }

    // Check if user has role access (Hybrid Model)
    const courseRequiredRole = course.required_role || 'guest'
    const isPremiumCourse = courseRequiredRole === 'member' || courseRequiredRole === 'diamond'
    const hasRoleBasedAccess = isPremiumCourse ? hasRoleAccess(userRole, courseRequiredRole) : false

    // A course is "free" only if:
    // 1. is_free = true, OR
    // 2. price = 0 AND it's NOT a premium course
    const isFree = course.is_free || (!isPremiumCourse && (course.price_thb === 0 || course.price_thb === null))
    const canAccessWithRole = hasRoleBasedAccess

    // Calculate discounted price for member buying diamond course
    let displayPrice = course.price_thb || 0
    let originalPrice = course.price_thb || 0
    let discountPercent = 0

    if (userRole === 'member' && courseRequiredRole === 'diamond' && !hasRoleBasedAccess) {
        discountPercent = 50
        displayPrice = Math.round(originalPrice * 0.5)
    }

    // If course is free OR user has subscription access, show free enrollment option
    if (isFree || canAccessWithRole) {
        const accessReason = isFree ? 'free' : canAccessWithRole ? 'role' : ''
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30">
                <Card className="max-w-md w-full mx-4">
                    <CardContent className="pt-8 pb-8 text-center">
                        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
                            accessReason === 'role'
                                ? 'bg-gradient-to-br from-amber-100 to-orange-100'
                                : 'bg-emerald-100'
                        }`}>
                            {accessReason === 'role' ? (
                                <Crown className="w-10 h-10 text-amber-500" />
                            ) : (
                                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                            )}
                        </div>

                        {accessReason === 'role' ? (
                            <>
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">
                                    สิทธิ์ {userRole === 'diamond' ? 'Diamond' : 'Member'}
                                </h2>
                                <p className="text-slate-500 mb-2">คุณมีสิทธิ์เข้าถึงคอร์สนี้ฟรี!</p>
                                <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-sm mb-6">
                                    <Sparkles className="w-3 h-3" />
                                    รวมในแพ็กเกจ {userRole === 'diamond' ? 'Diamond' : 'Member'}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white mb-4">
                                    <Sparkles className="w-4 h-4" />
                                    <span className="font-bold">คอร์สฟรี</span>
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800 mb-2">{course.title}</h2>
                                <p className="text-slate-500 mb-6">กดปุ่มด้านล่างเพื่อเริ่มเรียนได้ทันที</p>
                            </>
                        )}

                        {message.text && (
                            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
                                {message.text}
                            </div>
                        )}

                        <Button
                            onClick={handleFreeEnroll}
                            disabled={submitting}
                            className={`w-full h-12 text-white ${
                                accessReason === 'role'
                                    ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                                    : 'bg-gradient-to-r from-emerald-500 to-teal-500'
                            }`}
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    กำลังลงทะเบียน...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4 mr-2" />
                                    เริ่มเรียนฟรี
                                </>
                            )}
                        </Button>

                        <Button asChild variant="ghost" className="w-full mt-3">
                            <Link href={`/courses/${course.id}`}>
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                กลับหน้าคอร์ส
                            </Link>
                        </Button>

                        {/* Suggest packages */}
                        <div className="mt-6 p-3 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200">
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
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (isEnrolled) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30">
                <Card className="max-w-md w-full mx-4">
                    <CardContent className="pt-6 text-center">
                        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-slate-800 mb-2">คุณลงทะเบียนคอร์สนี้แล้ว</h2>
                        <p className="text-slate-500 mb-6">สามารถเข้าเรียนได้ทันที</p>
                        <Button asChild className="w-full bg-gradient-to-r from-rose-500 to-pink-500 text-white">
                            <Link href={`/dashboard/courses/${course.id}`}>
                                เข้าเรียน
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    // Calculate coin price based on displayPrice (after discount)
    const coinPrice = discountPercent > 0
        ? Math.ceil(displayPrice / 10)
        : (course.price_coin || Math.ceil((course.price_thb || 0) / 10))
    const canPayWithCoin = walletBalance >= coinPrice

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link
                        href={`/courses/${courseId}`}
                        className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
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
                    <div className="w-16" />
                </div>
            </header>

            <main className="container mx-auto px-4 py-8 max-w-4xl">
                <div className="grid md:grid-cols-5 gap-8">
                    {/* Order Summary */}
                    <div className="md:col-span-2">
                        <Card className="sticky top-24">
                            <CardHeader>
                                <CardTitle className="text-lg">สรุปคำสั่งซื้อ</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex gap-4">
                                    {course.cover_image ? (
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
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-slate-800 line-clamp-2">{course.title}</h3>
                                        <Badge className="mt-1 bg-rose-100 text-rose-700">คอร์สเรียน</Badge>
                                    </div>
                                </div>

                                <div className="border-t pt-4 space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">ราคาคอร์ส</span>
                                        {discountPercent > 0 ? (
                                            <div className="text-right">
                                                <span className="text-slate-400 line-through text-xs mr-2">
                                                    ฿{originalPrice.toLocaleString()}
                                                </span>
                                                <span className="font-medium text-rose-600">฿{displayPrice.toLocaleString()}</span>
                                            </div>
                                        ) : (
                                            <span className="font-medium">฿{displayPrice.toLocaleString()}</span>
                                        )}
                                    </div>
                                    {discountPercent > 0 && (
                                        <div className="flex justify-between text-sm">
                                            <span className="text-rose-500">ส่วนลด Member</span>
                                            <span className="font-medium text-rose-500">-{discountPercent}%</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">หรือจ่ายด้วย Coin</span>
                                        <span className="font-medium text-amber-600">{coinPrice.toLocaleString()} Coin</span>
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <div className="flex justify-between">
                                        <span className="font-semibold text-slate-800">ยอดรวม</span>
                                        <span className="text-xl font-bold text-rose-600">
                                            {paymentMethod === 'coin'
                                                ? `${coinPrice.toLocaleString()} Coin`
                                                : `฿${displayPrice.toLocaleString()}`
                                            }
                                        </span>
                                    </div>
                                </div>

                                {/* Trust badges */}
                                <div className="pt-4 space-y-2">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                                        <span>ชำระเงินปลอดภัย</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                        <span>เข้าถึงได้ตลอดชีพ</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Payment Form */}
                    <div className="md:col-span-3 space-y-6">
                        <h1 className="text-2xl font-bold text-slate-800">ชำระเงิน</h1>

                        {/* Message */}
                        {message.text && (
                            <div className={`p-4 rounded-xl flex items-center gap-3 ${
                                message.type === 'success'
                                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                                    : 'bg-red-50 border border-red-200 text-red-700'
                            }`}>
                                {message.type === 'success' ? (
                                    <CheckCircle2 className="w-5 h-5" />
                                ) : (
                                    <AlertCircle className="w-5 h-5" />
                                )}
                                {message.text}
                            </div>
                        )}

                        {/* Payment Method Selection */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-base">เลือกวิธีชำระเงิน</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <RadioGroup
                                    value={paymentMethod}
                                    onValueChange={(v) => setPaymentMethod(v as 'cash' | 'coin')}
                                    className="space-y-3"
                                >
                                    <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-colors cursor-pointer ${
                                        paymentMethod === 'cash' ? 'border-rose-500 bg-rose-50' : 'border-slate-200 hover:border-slate-300'
                                    }`}>
                                        <RadioGroupItem value="cash" id="cash" />
                                        <Label htmlFor="cash" className="flex-1 cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                                    <CreditCard className="w-5 h-5 text-emerald-600" />
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-slate-800">โอนเงิน / PromptPay</p>
                                                    <p className="text-sm text-slate-500">฿{(course.price_thb || 0).toLocaleString()}</p>
                                                </div>
                                            </div>
                                        </Label>
                                    </div>

                                    <div className={`flex items-center space-x-3 p-4 rounded-xl border-2 transition-colors ${
                                        canPayWithCoin ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
                                    } ${
                                        paymentMethod === 'coin' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-slate-300'
                                    }`}>
                                        <RadioGroupItem value="coin" id="coin" disabled={!canPayWithCoin} />
                                        <Label htmlFor="coin" className="flex-1 cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                                    <Coins className="w-5 h-5 text-amber-600" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-semibold text-slate-800">จ่ายด้วย Coin</p>
                                                    <p className="text-sm text-slate-500">{coinPrice.toLocaleString()} Coin</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs text-slate-400">ยอดคงเหลือ</p>
                                                    <p className={`font-semibold ${canPayWithCoin ? 'text-amber-600' : 'text-red-500'}`}>
                                                        {walletBalance.toLocaleString()} Coin
                                                    </p>
                                                </div>
                                            </div>
                                        </Label>
                                    </div>
                                </RadioGroup>

                                {!canPayWithCoin && paymentMethod === 'cash' && (
                                    <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                                        <p className="text-sm text-amber-700">
                                            Coin ไม่เพียงพอ?{' '}
                                            <Link href="/dashboard/wallet/topup" className="font-semibold underline">
                                                เติม Coin เพื่อรับส่วนลด
                                            </Link>
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Bank Transfer Details */}
                        {paymentMethod === 'cash' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">ข้อมูลการโอนเงิน</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                                        <p className="text-sm text-slate-500 mb-1">ธนาคาร</p>
                                        <p className="font-semibold text-slate-800">กสิกรไทย (KBANK)</p>
                                        <p className="text-sm text-slate-500 mt-3 mb-1">เลขบัญชี</p>
                                        <p className="font-semibold text-slate-800 font-mono">xxx-x-xxxxx-x</p>
                                        <p className="text-sm text-slate-500 mt-3 mb-1">ชื่อบัญชี</p>
                                        <p className="font-semibold text-slate-800">บริษัท อัพอิน แล็บ จำกัด</p>
                                    </div>

                                    <div>
                                        <Label className="text-slate-700 mb-2 block">อัปโหลดสลิปโอนเงิน *</Label>
                                        <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-rose-400 transition-colors">
                                            {slipPreview ? (
                                                <div className="space-y-3">
                                                    <img
                                                        src={slipPreview}
                                                        alt="Slip preview"
                                                        className="max-h-48 mx-auto rounded-lg"
                                                    />
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSlipFile(null)
                                                            setSlipPreview('')
                                                        }}
                                                    >
                                                        เปลี่ยนรูป
                                                    </Button>
                                                </div>
                                            ) : (
                                                <label className="cursor-pointer">
                                                    <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                                                    <p className="text-slate-600 font-medium">คลิกเพื่ออัปโหลดสลิป</p>
                                                    <p className="text-sm text-slate-400 mt-1">PNG, JPG ไม่เกิน 5MB</p>
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        onChange={handleSlipChange}
                                                        className="hidden"
                                                    />
                                                </label>
                                            )}
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => handlePayWithCash(displayPrice, originalPrice)}
                                        disabled={submitting || !slipFile}
                                        className="w-full h-12 bg-gradient-to-r from-rose-500 to-pink-500 text-white"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                กำลังส่ง...
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard className="w-4 h-4 mr-2" />
                                                ส่งสลิปยืนยันการชำระ
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        )}

                        {/* Coin Payment */}
                        {paymentMethod === 'coin' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">ยืนยันการชำระด้วย Coin</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-amber-700">ยอด Coin ที่ต้องจ่าย</span>
                                            <span className="font-bold text-amber-700">{coinPrice.toLocaleString()} Coin</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-amber-600">Coin คงเหลือหลังชำระ</span>
                                            <span className="font-semibold text-amber-600">
                                                {(walletBalance - coinPrice).toLocaleString()} Coin
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={() => handlePayWithCoin(coinPrice)}
                                        disabled={submitting || !canPayWithCoin}
                                        className="w-full h-12 bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                กำลังดำเนินการ...
                                            </>
                                        ) : (
                                            <>
                                                <Coins className="w-4 h-4 mr-2" />
                                                ยืนยันชำระ {coinPrice.toLocaleString()} Coin
                                            </>
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}
