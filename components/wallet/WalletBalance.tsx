'use client'

import { Trophy, TrendingUp, TrendingDown, History, BookOpen } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import CoinDisplay from './CoinDisplay'
import Link from 'next/link'

interface WalletData {
    balance: number
    total_earned: number
    total_spent: number
}

interface WalletBalanceProps {
    wallet: WalletData | null
    showActions?: boolean
    compact?: boolean
}

export default function WalletBalance({ wallet, showActions = true, compact = false }: WalletBalanceProps) {
    const balance = wallet?.balance ?? 0
    const totalEarned = wallet?.total_earned ?? 0
    const totalSpent = wallet?.total_spent ?? 0

    if (compact) {
        return (
            <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center">
                                <Trophy className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">แต้มสะสม</p>
                                <CoinDisplay amount={balance} size="lg" />
                            </div>
                        </div>
                        {showActions && (
                            <Button asChild size="sm" variant="outline" className="rounded-xl">
                                <Link href="/dashboard/wallet/history">
                                    <History className="w-4 h-4 mr-1" />
                                    ประวัติ
                                </Link>
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="glass-card border-0 rounded-3xl overflow-hidden">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    แต้มสะสม
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Main Balance */}
                <div className="text-center py-6 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl">
                    <p className="text-sm text-slate-500 mb-1">แต้มคงเหลือ</p>
                    <CoinDisplay amount={balance} size="xl" />
                    <p className="text-xs text-slate-400 mt-2">
                        ใช้ปลดล็อกคอนเทนต์พิเศษ
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-50 rounded-xl">
                        <div className="flex items-center gap-2 text-emerald-600 mb-1">
                            <TrendingUp className="w-4 h-4" />
                            <span className="text-xs">สะสมทั้งหมด</span>
                        </div>
                        <CoinDisplay amount={totalEarned} size="md" />
                    </div>
                    <div className="p-4 bg-violet-50 rounded-xl">
                        <div className="flex items-center gap-2 text-violet-600 mb-1">
                            <TrendingDown className="w-4 h-4" />
                            <span className="text-xs">ใช้ไปทั้งหมด</span>
                        </div>
                        <CoinDisplay amount={totalSpent} size="md" />
                    </div>
                </div>

                {/* Actions */}
                {showActions && (
                    <div className="flex gap-3">
                        <Button asChild className="flex-1 bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600 text-white rounded-xl">
                            <Link href="/store/articles">
                                <BookOpen className="w-4 h-4 mr-2" />
                                อ่านบทความ
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="flex-1 rounded-xl">
                            <Link href="/dashboard/wallet/history">
                                <History className="w-4 h-4 mr-2" />
                                ประวัติ
                            </Link>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
