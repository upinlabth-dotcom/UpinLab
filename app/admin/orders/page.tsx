import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Receipt, Clock, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import { OrderActions } from './order-actions'

export default async function AdminOrdersPage() {
    const supabase = await createClient()

    // Get only submitted orders (user clicked "ส่งให้แอดมินตรวจสอบ")
    const { data: orders, error } = await supabase
        .from('orders')
        .select('*')
        .not('submitted_at', 'is', null)
        .order('submitted_at', { ascending: false })

    // Get profiles for each order
    let ordersWithDetails: any[] = []
    if (orders && orders.length > 0) {
        const userIds = [...new Set(orders.map(o => o.user_id))]
        const couponIds = [...new Set(orders.filter(o => o.coupon_id).map(o => o.coupon_id))]

        const { data: profiles } = await supabase
            .from('profiles')
            .select('id, email, full_name, avatar_url, role')
            .in('id', userIds)

        const { data: coupons } = couponIds.length > 0
            ? await supabase.from('coupons').select('id, code, discount_type, discount_value').in('id', couponIds)
            : { data: [] }

        ordersWithDetails = orders.map(order => ({
            ...order,
            profiles: profiles?.find(p => p.id === order.user_id) || null,
            coupons: coupons?.find(c => c.id === order.coupon_id) || null,
        }))
    }

    const stats = {
        pending: orders?.filter(o => o.status === 'pending').length || 0,
        paid: orders?.filter(o => o.status === 'paid').length || 0,
        cancelled: orders?.filter(o => o.status === 'cancelled').length || 0,
        total: orders?.length || 0,
    }

    const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
        pending: { label: 'รอชำระ', color: 'bg-amber-100 text-amber-700', icon: Clock },
        paid: { label: 'ชำระแล้ว', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
        cancelled: { label: 'ยกเลิก', color: 'bg-red-100 text-red-700', icon: XCircle },
        expired: { label: 'หมดอายุ', color: 'bg-slate-100 text-slate-700', icon: AlertCircle },
    }

    const packageConfig: Record<string, { label: string; color: string }> = {
        member: { label: 'Member', color: 'from-amber-500 to-orange-500' },
        diamond: { label: 'Diamond', color: 'from-cyan-500 to-blue-500' },
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-800">จัดการคำสั่งซื้อ</h1>
                <p className="text-slate-500">ตรวจสอบและยืนยันการชำระเงิน</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                <Receipt className="w-5 h-5 text-slate-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
                                <p className="text-xs text-slate-500">ทั้งหมด</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Clock className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
                                <p className="text-xs text-slate-500">รอตรวจสอบ</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-emerald-600">{stats.paid}</p>
                                <p className="text-xs text-slate-500">ชำระแล้ว</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="glass-card border-0 rounded-xl">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                                <XCircle className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
                                <p className="text-xs text-slate-500">ยกเลิก</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Orders List */}
            <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                <CardHeader className="border-b border-slate-100">
                    <CardTitle className="flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-rose-500" />
                        รายการคำสั่งซื้อ
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    {error ? (
                        <div className="p-8 text-center text-red-500">
                            เกิดข้อผิดพลาด: {error.message}
                        </div>
                    ) : !ordersWithDetails || ordersWithDetails.length === 0 ? (
                        <div className="p-12 text-center text-slate-400">
                            <Receipt className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p>ยังไม่มีคำสั่งซื้อ</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {ordersWithDetails.map((order) => {
                                const status = statusConfig[order.status] || statusConfig.pending
                                const pkg = packageConfig[order.package_type] || packageConfig.member
                                const StatusIcon = status.icon

                                return (
                                    <div key={order.id} className="p-4 hover:bg-slate-50 transition-colors">
                                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                                            {/* Order Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="font-mono text-sm text-slate-500">
                                                        #{order.id.slice(0, 8).toUpperCase()}
                                                    </span>
                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {status.label}
                                                    </span>
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium text-white bg-gradient-to-r ${pkg.color}`}>
                                                        {pkg.label}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 text-sm">
                                                    <span className="text-slate-800 font-medium">
                                                        {(order.profiles as any)?.full_name || (order.profiles as any)?.email || 'Unknown'}
                                                    </span>
                                                    <span className="text-slate-400">
                                                        {(order.profiles as any)?.email}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                                                    <span>
                                                        สร้างเมื่อ: {new Date(order.created_at).toLocaleString('th-TH')}
                                                    </span>
                                                    {order.slip_url && (
                                                        <a
                                                            href={order.slip_url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-blue-500 hover:underline"
                                                        >
                                                            ดูสลิป
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Amount */}
                                            <div className="text-right">
                                                {order.discount_amount > 0 && (
                                                    <p className="text-xs text-slate-400 line-through">
                                                        ฿{order.original_amount?.toLocaleString()}
                                                    </p>
                                                )}
                                                <p className="text-xl font-bold text-slate-800">
                                                    ฿{order.amount.toLocaleString()}
                                                </p>
                                                {(order.coupons as any)?.code && (
                                                    <p className="text-xs text-emerald-600">
                                                        คูปอง: {(order.coupons as any).code}
                                                    </p>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            {order.status === 'pending' && (
                                                <OrderActions
                                                    orderId={order.id}
                                                    userId={order.user_id}
                                                    packageType={order.package_type}
                                                    couponId={order.coupon_id}
                                                />
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
