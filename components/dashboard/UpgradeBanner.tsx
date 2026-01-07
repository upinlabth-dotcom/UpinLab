'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Crown, Sparkles, ArrowRight, Check, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UpgradeBannerProps {
    userRole: string
    className?: string
    variant?: 'default' | 'compact'
}

const upgradeContent = {
    guest: {
        title: 'เริ่มต้นเส้นทางการเรียนรู้',
        subtitle: 'สมัครสมาชิกเพื่อเข้าถึงคอร์สคุณภาพทั้งหมด',
        targetRole: 'Member',
        benefits: [
            'เข้าถึงคอร์ส Member ทั้งหมด',
            'ดาวน์โหลดโปรแกรม Member',
            'อัพเดทตลอดชีพ',
        ],
        gradient: 'from-amber-500 via-orange-500 to-rose-500',
        buttonText: 'สมัคร Member',
        price: '990',
    },
    member: {
        title: 'อัพเกรดเป็น Diamond',
        subtitle: 'ปลดล็อคทุกอย่างที่ UPIN LAB มีให้',
        targetRole: 'Diamond',
        benefits: [
            'เข้าถึงคอร์สทั้งหมด (รวม Diamond)',
            'ดาวน์โหลดโปรแกรมทั้งหมด',
            'Priority Support',
            'เข้าถึง Community พิเศษ',
        ],
        gradient: 'from-cyan-500 via-blue-500 to-violet-500',
        buttonText: 'อัพเกรด Diamond',
        price: '2,990',
    },
}

export function UpgradeBanner({ userRole, className, variant = 'default' }: UpgradeBannerProps) {
    // Don't show for diamond or admin
    if (userRole === 'diamond' || userRole === 'admin' || userRole === 'super_admin') {
        return null
    }

    const content = upgradeContent[userRole as keyof typeof upgradeContent] || upgradeContent.guest

    if (variant === 'compact') {
        return (
            <div className={cn(
                'relative overflow-hidden rounded-2xl p-4',
                `bg-gradient-to-r ${content.gradient}`,
                className
            )}>
                <div className="relative z-10 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                            <Crown className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <p className="font-semibold text-white text-sm">{content.title}</p>
                            <p className="text-white/80 text-xs">{content.subtitle}</p>
                        </div>
                    </div>
                    <Button asChild size="sm" className="bg-white text-slate-800 hover:bg-white/90 rounded-xl shadow-lg">
                        <Link href="/pricing">
                            {content.buttonText}
                            <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </Button>
                </div>
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
            </div>
        )
    }

    return (
        <div className={cn(
            'relative overflow-hidden rounded-3xl p-6 md:p-8',
            `bg-gradient-to-br ${content.gradient}`,
            className
        )}>
            {/* Background decorations */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            </div>

            <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    {/* Content */}
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
                                <Crown className="w-5 h-5 text-white" />
                            </div>
                            <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur">
                                <span className="text-white text-xs font-medium">{content.targetRole}</span>
                            </div>
                        </div>

                        <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                            {content.title}
                        </h3>
                        <p className="text-white/80 mb-4">
                            {content.subtitle}
                        </p>

                        {/* Benefits */}
                        <ul className="space-y-2 mb-6">
                            {content.benefits.map((benefit, i) => (
                                <li key={i} className="flex items-center gap-2 text-white/90 text-sm">
                                    <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                                        <Check className="w-3 h-3 text-white" />
                                    </div>
                                    {benefit}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* CTA */}
                    <div className="flex flex-col items-center md:items-end gap-3">
                        <div className="text-center md:text-right">
                            <p className="text-white/60 text-sm">เริ่มต้นเพียง</p>
                            <p className="text-4xl font-bold text-white">
                                ฿{content.price}
                                <span className="text-lg font-normal text-white/60">/ตลอดชีพ</span>
                            </p>
                        </div>
                        <Button asChild size="lg" className="bg-white text-slate-800 hover:bg-white/90 rounded-2xl shadow-xl px-8 group">
                            <Link href="/pricing">
                                <Sparkles className="w-5 h-5 mr-2" />
                                {content.buttonText}
                                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    )
}
