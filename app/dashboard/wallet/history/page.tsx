import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, History, Filter, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import TransactionHistory from '@/components/wallet/TransactionHistory'
import WalletBalance from '@/components/wallet/WalletBalance'

export default async function WalletHistoryPage({
    searchParams
}: {
    searchParams: { type?: string; page?: string }
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    // Get wallet
    const { data: wallet } = await supabase
        .rpc('get_or_create_wallet', { p_user_id: user.id })

    // Build query with optional type filter
    let query = supabase
        .from('wallet_transactions')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    const typeFilter = searchParams.type
    if (typeFilter && typeFilter !== 'all') {
        query = query.eq('type', typeFilter)
    }

    // Pagination
    const page = parseInt(searchParams.page || '1')
    const pageSize = 20
    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data: transactions, count } = await query.range(from, to)

    const totalPages = Math.ceil((count || 0) / pageSize)

    // Get transaction type stats
    const { data: typeStats } = await supabase
        .from('wallet_transactions')
        .select('type')
        .eq('user_id', user.id)

    const typeCounts = (typeStats || []).reduce((acc, tx) => {
        acc[tx.type] = (acc[tx.type] || 0) + 1
        return acc
    }, {} as Record<string, number>)

    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            {/* Header */}
            <div className="flex items-center gap-4 mb-8">
                <Button asChild variant="ghost" size="icon" className="rounded-xl">
                    <Link href="/dashboard/wallet">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                </Button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <History className="w-7 h-7 text-blue-500" />
                        ประวัติรายการ
                    </h1>
                    <p className="text-slate-500 mt-1">
                        ทั้งหมด {count || 0} รายการ
                    </p>
                </div>
            </div>

            {/* Current Balance */}
            <div className="mb-6">
                <WalletBalance wallet={wallet} showActions={false} compact />
            </div>

            {/* Type Filter */}
            <Card className="glass-card border-0 rounded-2xl mb-6">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm text-slate-500 flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        กรองตามประเภท
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        <FilterButton
                            href="/dashboard/wallet/history"
                            active={!typeFilter || typeFilter === 'all'}
                            count={count || 0}
                        >
                            ทั้งหมด
                        </FilterButton>
                        <FilterButton
                            href="/dashboard/wallet/history?type=topup"
                            active={typeFilter === 'topup'}
                            count={typeCounts.topup || 0}
                        >
                            เติม Coin
                        </FilterButton>
                        <FilterButton
                            href="/dashboard/wallet/history?type=purchase"
                            active={typeFilter === 'purchase'}
                            count={typeCounts.purchase || 0}
                        >
                            ซื้อสินค้า
                        </FilterButton>
                        <FilterButton
                            href="/dashboard/wallet/history?type=refund"
                            active={typeFilter === 'refund'}
                            count={typeCounts.refund || 0}
                        >
                            คืน Coin
                        </FilterButton>
                        <FilterButton
                            href="/dashboard/wallet/history?type=referral_bonus"
                            active={typeFilter === 'referral_bonus'}
                            count={typeCounts.referral_bonus || 0}
                        >
                            โบนัสแนะนำ
                        </FilterButton>
                        <FilterButton
                            href="/dashboard/wallet/history?type=reward"
                            active={typeFilter === 'reward'}
                            count={typeCounts.reward || 0}
                        >
                            รางวัล
                        </FilterButton>
                    </div>
                </CardContent>
            </Card>

            {/* Transactions List */}
            <TransactionHistory transactions={transactions || []} />

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                    {page > 1 && (
                        <Button asChild variant="outline" size="sm" className="rounded-xl">
                            <Link href={`/dashboard/wallet/history?${typeFilter ? `type=${typeFilter}&` : ''}page=${page - 1}`}>
                                ก่อนหน้า
                            </Link>
                        </Button>
                    )}

                    <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                            let pageNum: number
                            if (totalPages <= 5) {
                                pageNum = i + 1
                            } else if (page <= 3) {
                                pageNum = i + 1
                            } else if (page >= totalPages - 2) {
                                pageNum = totalPages - 4 + i
                            } else {
                                pageNum = page - 2 + i
                            }

                            return (
                                <Button
                                    key={pageNum}
                                    asChild
                                    variant={page === pageNum ? 'default' : 'ghost'}
                                    size="sm"
                                    className={`w-10 rounded-xl ${page === pageNum ? 'bg-amber-500 hover:bg-amber-600' : ''}`}
                                >
                                    <Link href={`/dashboard/wallet/history?${typeFilter ? `type=${typeFilter}&` : ''}page=${pageNum}`}>
                                        {pageNum}
                                    </Link>
                                </Button>
                            )
                        })}
                    </div>

                    {page < totalPages && (
                        <Button asChild variant="outline" size="sm" className="rounded-xl">
                            <Link href={`/dashboard/wallet/history?${typeFilter ? `type=${typeFilter}&` : ''}page=${page + 1}`}>
                                ถัดไป
                            </Link>
                        </Button>
                    )}
                </div>
            )}

            {/* Summary Stats */}
            <Card className="mt-8 border-0 bg-slate-50">
                <CardContent className="p-6">
                    <h3 className="font-semibold text-slate-800 mb-4">สรุปรายการ</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                        <div className="p-3 bg-white rounded-xl">
                            <p className="text-2xl font-bold text-emerald-600">
                                {typeCounts.topup || 0}
                            </p>
                            <p className="text-xs text-slate-500">เติม Coin</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl">
                            <p className="text-2xl font-bold text-rose-600">
                                {typeCounts.purchase || 0}
                            </p>
                            <p className="text-xs text-slate-500">ซื้อสินค้า</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl">
                            <p className="text-2xl font-bold text-violet-600">
                                {typeCounts.referral_bonus || 0}
                            </p>
                            <p className="text-xs text-slate-500">โบนัสแนะนำ</p>
                        </div>
                        <div className="p-3 bg-white rounded-xl">
                            <p className="text-2xl font-bold text-amber-600">
                                {typeCounts.reward || 0}
                            </p>
                            <p className="text-xs text-slate-500">รางวัล</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function FilterButton({
    href,
    active,
    count,
    children
}: {
    href: string
    active: boolean
    count: number
    children: React.ReactNode
}) {
    return (
        <Button
            asChild
            variant={active ? 'default' : 'outline'}
            size="sm"
            className={`rounded-xl ${active ? 'bg-amber-500 hover:bg-amber-600' : ''}`}
        >
            <Link href={href}>
                {children}
                <span className={`ml-1 text-xs ${active ? 'text-white/80' : 'text-slate-400'}`}>
                    ({count})
                </span>
            </Link>
        </Button>
    )
}
