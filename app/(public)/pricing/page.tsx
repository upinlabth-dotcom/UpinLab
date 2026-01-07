import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Check, X, Sparkles, Crown, Diamond, ArrowRight, Zap, User, LogOut, Home, Ticket } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { CouponInput } from './coupon-input'

export default async function PricingPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    let profile = null
    if (user) {
        const { data } = await supabase
            .from('profiles')
            .select('role, avatar_url, full_name')
            .eq('id', user.id)
            .single()
        profile = data
    }

    const isLoggedIn = !!user
    const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url
    const fullName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'
    const initials = fullName?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
    const userRole = profile?.role || 'guest'

    const plans = [
        {
            name: 'Free',
            price: '0',
            description: 'สำหรับผู้เริ่มต้นอยากทดลองเรียน',
            icon: Sparkles,
            gradient: 'from-slate-500 to-slate-600',
            targetRole: 'guest',
            features: [
                'เข้าถึงคอร์สเรียนฟรีทั้งหมด',
                'ดูตัวอย่างบทเรียนได้',
                'Community Support',
            ],
            notIncluded: [
                'Source Code โปรเจกต์จริง',
                'คอร์ส Premium (Workshop)',
                'UPIN Programs download',
            ],
            cta: 'เริ่มเรียนฟรี',
            href: isLoggedIn ? '/dashboard' : '/login',
            variant: 'outline'
        },
        {
            name: 'Member',
            price: '990',
            originalPrice: '1,990',
            period: '/ตลอดชีพ',
            description: 'คุ้มค่าที่สุด! เข้าถึงทุกเนื้อหา',
            icon: Crown,
            gradient: 'from-amber-500 to-orange-500',
            targetRole: 'member',
            isPopular: true,
            features: [
                'เข้าถึงคอร์สเรียนฟรีทั้งหมด',
                'ปลดล็อกคอร์ส Premium ทั้งหมด',
                'Source Code โปรเจกต์จริง',
                'เข้าร่วม Discord Member',
                'อัปเดตเนื้อหาใหม่ฟรี',
            ],
            notIncluded: [
                'UPIN Programs (Software)',
            ],
            cta: 'สมัคร Member',
            href: isLoggedIn ? '/payment?package=member' : '/login',
            variant: 'default'
        },
        {
            name: 'Diamond',
            price: '2,990',
            originalPrice: '4,990',
            period: '/ตลอดชีพ',
            description: 'ครบจบสำหรับสายสร้าง (Builder)',
            icon: Diamond,
            gradient: 'from-cyan-500 to-blue-500',
            targetRole: 'diamond',
            features: [
                'ทุกสิทธิประโยชน์ของ Member',
                'ดาวน์โหลด UPIN Programs (Tools) ได้ไม่อั้น',
                'Exclusive Automation Templates',
                'Support พิเศษแบบ 1:1',
            ],
            notIncluded: [],
            cta: 'สมัคร Diamond',
            href: isLoggedIn ? '/payment?package=diamond' : '/login',
            variant: 'outline'
        }
    ]

    const roleHierarchy: Record<string, number> = {
        'guest': 0,
        'member': 1,
        'diamond': 2,
        'admin': 3,
        'super_admin': 4,
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-rose-50/50 via-white to-pink-50/30 flex flex-col overflow-hidden">
            {/* Animated Background Blobs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="blob blob-1" />
                <div className="blob blob-2" />
                <div className="blob blob-3" />
            </div>

            {/* Navigation */}
            <nav className="sticky top-0 z-50 glass border-b border-white/20">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="group flex items-center gap-2">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-pink-500 rounded-xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-lg">
                                <Zap className="w-5 h-5 text-white" />
                            </div>
                        </div>
                        <span className="font-black text-xl tracking-tight">
                            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                                UPIN LAB
                            </span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button asChild variant="ghost" className="text-slate-700 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all duration-200 hover:scale-105">
                            <Link href="/courses">คอร์สเรียน</Link>
                        </Button>

                        {isLoggedIn ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-10 gap-2 rounded-xl hover:bg-rose-50 pr-2 pl-1">
                                        <Avatar className="h-8 w-8 ring-2 ring-rose-500/30">
                                            <AvatarImage src={avatarUrl} alt={fullName} />
                                            <AvatarFallback className="bg-gradient-to-br from-rose-500 to-pink-500 text-white text-xs font-bold">
                                                {initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">
                                            {fullName}
                                        </span>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56 p-2 rounded-xl" align="end">
                                    <div className="px-2 py-1.5 mb-1">
                                        <p className="text-sm font-semibold text-slate-800">{fullName}</p>
                                        <p className="text-xs text-slate-500 capitalize">{userRole}</p>
                                    </div>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                        <Link href="/dashboard" className="flex items-center gap-2">
                                            <Home className="w-4 h-4" />
                                            <span>ไปยัง Dashboard</span>
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
                                        <Link href="/dashboard/profile" className="flex items-center gap-2">
                                            <User className="w-4 h-4" />
                                            <span>โปรไฟล์</span>
                                        </Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Button asChild className="bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-lg shadow-rose-500/25 rounded-xl shimmer transition-all duration-200 hover:scale-105">
                                <Link href="/login">เข้าสู่ระบบ</Link>
                            </Button>
                        )}
                    </div>
                </div>
            </nav>

            <main className="relative container mx-auto px-4 py-16 flex-1 flex flex-col items-center">
                {/* Header */}
                <div className="text-center space-y-6 mb-16 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-100 to-pink-100 border border-rose-200">
                        <Zap className="w-4 h-4 text-rose-500" />
                        <span className="text-sm font-medium text-rose-700">แพ็คเกจสุดคุ้ม</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-slate-800">
                        ลงทุนครั้งเดียว{' '}
                        <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-red-500 bg-clip-text text-transparent">
                            ใช้งานได้ตลอดชีพ
                        </span>
                    </h1>
                    <p className="text-xl text-slate-500">
                        เลือกแพ็กเกจที่เหมาะกับเป้าหมายของคุณ ไม่มีการตัดบัตรรายเดือน
                    </p>
                </div>

                {/* Coupon Section - Show only for logged in users */}
                {isLoggedIn && (
                    <div className="w-full max-w-md mb-12">
                        <CouponInput userId={user.id} currentRole={userRole} />
                    </div>
                )}

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full">
                    {plans.map((plan) => {
                        const userLevel = roleHierarchy[userRole] || 0
                        const planLevel = roleHierarchy[plan.targetRole] || 0
                        const hasThisPlan = userLevel >= planLevel && userLevel > 0

                        return (
                            <Card
                                key={plan.name}
                                className={`relative flex flex-col glass-card border-0 rounded-3xl overflow-hidden transition-all duration-300 ${
                                    plan.isPopular
                                        ? 'md:scale-105 shadow-2xl shadow-rose-500/20 ring-2 ring-rose-500/50 z-10'
                                        : 'hover-lift'
                                } ${hasThisPlan ? 'ring-2 ring-emerald-500/50' : ''}`}
                            >
                                {/* Popular Badge */}
                                {plan.isPopular && !hasThisPlan && (
                                    <div className="absolute -top-0 left-0 right-0 flex justify-center">
                                        <span className="bg-gradient-to-r from-rose-500 to-pink-500 text-white px-6 py-2 rounded-b-xl text-sm font-medium shadow-lg">
                                            แนะนำ
                                        </span>
                                    </div>
                                )}

                                {/* Current Plan Badge */}
                                {hasThisPlan && (
                                    <div className="absolute -top-0 left-0 right-0 flex justify-center">
                                        <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-6 py-2 rounded-b-xl text-sm font-medium shadow-lg">
                                            แพ็กเกจปัจจุบัน
                                        </span>
                                    </div>
                                )}

                                <CardHeader className={`pt-${plan.isPopular || hasThisPlan ? '12' : '6'}`}>
                                    {/* Icon */}
                                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${plan.gradient} flex items-center justify-center mb-4 shadow-lg`}>
                                        <plan.icon className="w-7 h-7 text-white" />
                                    </div>
                                    <CardTitle className="text-2xl text-slate-800">{plan.name}</CardTitle>
                                    <CardDescription className="text-slate-500">{plan.description}</CardDescription>
                                </CardHeader>

                                <CardContent className="flex-1 space-y-6">
                                    {/* Price */}
                                    <div>
                                        {plan.originalPrice && (
                                            <span className="text-sm text-slate-400 line-through">฿{plan.originalPrice}</span>
                                        )}
                                        <div className="flex items-baseline gap-1">
                                            <span className={`text-4xl font-bold ${plan.name === 'Member' ? 'text-rose-600' : plan.name === 'Diamond' ? 'text-violet-600' : 'text-slate-800'}`}>฿{plan.price}</span>
                                            {plan.period && <span className="text-slate-400">{plan.period}</span>}
                                        </div>
                                    </div>

                                    {/* Features */}
                                    <ul className="space-y-3">
                                        {plan.features.map((feature) => (
                                            <li key={feature} className="flex items-start gap-3 text-sm">
                                                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                                                    <Check className="w-3 h-3 text-emerald-600" />
                                                </div>
                                                <span className="text-slate-600">{feature}</span>
                                            </li>
                                        ))}
                                        {plan.notIncluded.map((feature) => (
                                            <li key={feature} className="flex items-start gap-3 text-sm opacity-50">
                                                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                                                    <X className="w-3 h-3 text-slate-400" />
                                                </div>
                                                <span className="text-slate-400">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>

                                <CardFooter className="pt-4">
                                    {hasThisPlan ? (
                                        <Button
                                            className="w-full rounded-xl py-6 text-base bg-emerald-500 hover:bg-emerald-600 text-white"
                                            disabled
                                        >
                                            <Check className="w-4 h-4 mr-2" />
                                            คุณมีแพ็กเกจนี้แล้ว
                                        </Button>
                                    ) : (
                                        <Button
                                            asChild
                                            className={`w-full rounded-xl py-6 text-base group ${
                                                plan.isPopular
                                                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-lg shadow-rose-500/25'
                                                    : plan.name === 'Diamond'
                                                    ? 'bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white shadow-lg shadow-violet-500/25'
                                                    : 'border-2 border-slate-200 hover:border-rose-300 hover:bg-rose-50 text-slate-700'
                                            }`}
                                            variant={plan.isPopular || plan.name === 'Diamond' ? 'default' : 'outline'}
                                            size="lg"
                                        >
                                            <Link href={plan.href}>
                                                {plan.cta}
                                                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                            </Link>
                                        </Button>
                                    )}
                                </CardFooter>
                            </Card>
                        )
                    })}
                </div>

                {/* Trust badges */}
                <div className="mt-16 text-center">
                    <p className="text-slate-400 text-sm mb-4">เชื่อมั่นโดยนักเรียนกว่า 1,000+ คน</p>
                    <div className="flex items-center justify-center gap-8 flex-wrap">
                        {['ชำระเงินปลอดภัย', 'เข้าถึงตลอดชีพ', 'Community Support'].map((badge) => (
                            <div key={badge} className="flex items-center gap-2 text-sm text-slate-500">
                                <Check className="w-4 h-4 text-emerald-500" />
                                <span>{badge}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative border-t bg-white/80 backdrop-blur-sm py-8 mt-16">
                <div className="container mx-auto px-4 text-center text-slate-400">
                    © 2026 UPIN LAB. All rights reserved.
                </div>
            </footer>
        </div>
    )
}
