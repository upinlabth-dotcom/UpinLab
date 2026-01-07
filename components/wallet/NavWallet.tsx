'use client'

import Link from 'next/link'
import { Trophy, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface NavWalletProps {
    balance: number
    variant?: 'desktop' | 'mobile' | 'dropdown'
}

export default function NavWallet({ balance, variant = 'desktop' }: NavWalletProps) {
    if (variant === 'mobile') {
        return (
            <Link
                href="/dashboard/wallet"
                className="flex flex-col items-center gap-1 px-4 py-2 text-slate-600 hover:text-amber-600 transition-colors rounded-xl hover:bg-amber-50"
            >
                <div className="relative">
                    <Trophy className="w-5 h-5" />
                    {balance > 0 && (
                        <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 text-[10px] font-bold bg-amber-500 text-white rounded-full flex items-center justify-center">
                            {balance > 999 ? '999+' : balance > 99 ? '99+' : balance}
                        </span>
                    )}
                </div>
                <span className="text-[10px] font-medium">แต้ม</span>
            </Link>
        )
    }

    if (variant === 'dropdown') {
        return (
            <Link href="/dashboard/wallet" className="flex items-center gap-3 p-2 w-full">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                    <Trophy className="w-4 h-4 text-amber-600" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700">แต้มสะสม</p>
                    <p className="text-xs text-amber-600 font-semibold flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        {balance.toLocaleString('th-TH')} แต้ม
                    </p>
                </div>
            </Link>
        )
    }

    // Desktop variant
    return (
        <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-slate-600 hover:text-amber-600 hover:bg-amber-50 gap-2 rounded-xl transition-all duration-200 hover:scale-105"
        >
            <Link href="/dashboard/wallet">
                <div className="relative flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center">
                        <Star className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="font-semibold text-amber-600">
                        {balance.toLocaleString('th-TH')}
                    </span>
                </div>
            </Link>
        </Button>
    )
}
