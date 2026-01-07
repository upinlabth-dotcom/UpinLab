'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Banknote, Users, TrendingUp, Search, RefreshCw,
    Loader2, CheckCircle2, AlertCircle, Wallet, Send,
    DollarSign, Clock, CreditCard
} from 'lucide-react'

interface InstructorEarning {
    id: string
    user_id: string
    balance: number
    total_earned: number
    total_paid_out: number
    profile?: {
        full_name: string
        email: string
        avatar_url: string
    }
    payout_info?: {
        bank_name: string
        account_number: string
        account_name: string
        status: string
    }
}

interface PayoutHistory {
    id: string
    user_id: string
    amount: number
    bank_name: string
    account_number: string
    account_name: string
    admin_note: string
    created_at: string
    profile?: {
        full_name: string
    }
}

export default function AdminInstructorPayoutsPage() {
    const [earnings, setEarnings] = useState<InstructorEarning[]>([])
    const [payoutHistory, setPayoutHistory] = useState<PayoutHistory[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showPayoutDialog, setShowPayoutDialog] = useState(false)
    const [selectedInstructor, setSelectedInstructor] = useState<InstructorEarning | null>(null)
    const [payoutAmount, setPayoutAmount] = useState('')
    const [payoutNote, setPayoutNote] = useState('')
    const [processing, setProcessing] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            // Fetch instructor earnings
            const { data: earningsData, error: earningsError } = await supabase
                .from('instructor_earnings')
                .select('*')
                .order('balance', { ascending: false })

            if (earningsError) throw earningsError

            // Get user IDs to fetch profiles
            const userIds = earningsData?.map(e => e.user_id) || []

            // Fetch profiles for these users
            const { data: profilesData } = userIds.length > 0
                ? await supabase.from('profiles').select('id, full_name, email, avatar_url').in('id', userIds)
                : { data: [] }

            // Fetch payout info for these users
            const { data: payoutInfoData } = userIds.length > 0
                ? await supabase.from('instructor_payout_info').select('user_id, bank_name, account_number, account_name, status').in('user_id', userIds).eq('is_active', true)
                : { data: [] }

            // Combine data
            const earningsWithDetails = (earningsData || []).map(earning => ({
                ...earning,
                profile: profilesData?.find(p => p.id === earning.user_id),
                payout_info: payoutInfoData?.find(p => p.user_id === earning.user_id)
            }))

            setEarnings(earningsWithDetails)

            // Fetch recent payout history
            const { data: historyData, error: historyError } = await supabase
                .from('instructor_payouts')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(20)

            if (historyError) throw historyError

            // Get profiles for history
            const historyUserIds = historyData?.map(h => h.user_id) || []
            const { data: historyProfiles } = historyUserIds.length > 0
                ? await supabase.from('profiles').select('id, full_name').in('id', historyUserIds)
                : { data: [] }

            const historyWithProfiles = (historyData || []).map(payout => ({
                ...payout,
                profile: historyProfiles?.find(p => p.id === payout.user_id)
            }))

            setPayoutHistory(historyWithProfiles)

        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handlePayout() {
        if (!selectedInstructor || !payoutAmount) return

        const amount = parseFloat(payoutAmount)
        if (isNaN(amount) || amount <= 0) {
            setMessage({ type: 'error', text: 'กรุณาระบุจำนวนเงินที่ถูกต้อง' })
            return
        }

        if (amount > selectedInstructor.balance) {
            setMessage({ type: 'error', text: 'จำนวนเงินเกินยอดคงเหลือ' })
            return
        }

        if (!selectedInstructor.payout_info) {
            setMessage({ type: 'error', text: 'Instructor ยังไม่มีบัญชีรับเงินที่อนุมัติ' })
            return
        }

        setProcessing(true)
        setMessage({ type: '', text: '' })

        try {
            const { data, error } = await supabase.rpc('record_instructor_payout', {
                p_user_id: selectedInstructor.user_id,
                p_amount: amount,
                p_bank_name: selectedInstructor.payout_info.bank_name,
                p_account_number: selectedInstructor.payout_info.account_number,
                p_account_name: selectedInstructor.payout_info.account_name,
                p_admin_note: payoutNote || null
            })

            if (error) throw error

            if (data && !data.success) {
                throw new Error(data.error || 'เกิดข้อผิดพลาด')
            }

            // Create notification for instructor
            await supabase.from('notifications').insert({
                user_id: selectedInstructor.user_id,
                type: 'coins',
                title: 'ได้รับเงินจากรายได้คอร์ส',
                message: `คุณได้รับเงินจำนวน ฿${amount.toLocaleString()} โอนเข้าบัญชี ${selectedInstructor.payout_info.bank_name} เรียบร้อยแล้ว`,
                data: { amount, bank: selectedInstructor.payout_info.bank_name }
            })

            setMessage({ type: 'success', text: `บันทึกการโอนเงิน ฿${amount.toLocaleString()} สำเร็จ!` })
            setShowPayoutDialog(false)
            setSelectedInstructor(null)
            setPayoutAmount('')
            setPayoutNote('')
            fetchData()

        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setProcessing(false)
        }
    }

    const filteredEarnings = earnings.filter(e => {
        const name = e.profile?.full_name || ''
        const email = e.profile?.email || ''
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase())
    })

    const totalBalance = earnings.reduce((sum, e) => sum + (e.balance || 0), 0)
    const totalEarned = earnings.reduce((sum, e) => sum + (e.total_earned || 0), 0)
    const totalPaidOut = earnings.reduce((sum, e) => sum + (e.total_paid_out || 0), 0)

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-6xl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                            <Banknote className="w-4 h-4 text-white" />
                        </div>
                        จ่ายเงิน Instructors
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">บันทึกการโอนเงินให้ Instructor</p>
                </div>
                <Button onClick={fetchData} variant="outline" size="sm" className="gap-2 rounded-xl">
                    <RefreshCw className="w-4 h-4" />
                    รีเฟรช
                </Button>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success'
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

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Wallet className="w-5 h-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">ยอดค้างจ่ายรวม</p>
                                <p className="text-xl font-bold text-amber-600">฿{totalBalance.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <TrendingUp className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">รายได้รวมทั้งหมด</p>
                                <p className="text-xl font-bold text-emerald-600">฿{totalEarned.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                                <Send className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">จ่ายไปแล้ว</p>
                                <p className="text-xl font-bold text-blue-600">฿{totalPaidOut.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-0 shadow-sm">
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center">
                                <Users className="w-5 h-5 text-violet-600" />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500">Instructors</p>
                                <p className="text-xl font-bold text-violet-600">{earnings.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Instructor Earnings Table */}
            <Card className="rounded-2xl border-0 shadow-sm">
                <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base">ยอดค้างจ่าย Instructor</CardTitle>
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="ค้นหา..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 rounded-xl"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Instructor</TableHead>
                                <TableHead>บัญชีรับเงิน</TableHead>
                                <TableHead className="text-right">ยอดค้างจ่าย</TableHead>
                                <TableHead className="text-right">รายได้รวม</TableHead>
                                <TableHead className="text-right">จ่ายแล้ว</TableHead>
                                <TableHead className="text-right">จัดการ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredEarnings.map((earning) => (
                                <TableRow key={earning.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center text-white font-bold">
                                                {(earning.profile?.full_name || 'U')[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {earning.profile?.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {earning.profile?.email || ''}
                                                </p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        {earning.payout_info ? (
                                            <div className="text-sm">
                                                <p className="font-medium text-slate-700">{earning.payout_info.bank_name}</p>
                                                <p className="text-xs text-slate-500">
                                                    {earning.payout_info.account_name} • ****{earning.payout_info.account_number.slice(-4)}
                                                </p>
                                            </div>
                                        ) : (
                                            <Badge variant="secondary" className="bg-slate-100 text-slate-500">
                                                ยังไม่มีบัญชี
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className={`font-bold ${earning.balance > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                                            ฿{(earning.balance || 0).toLocaleString()}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="text-emerald-600">
                                            ฿{(earning.total_earned || 0).toLocaleString()}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="text-blue-600">
                                            ฿{(earning.total_paid_out || 0).toLocaleString()}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setSelectedInstructor(earning)
                                                setPayoutAmount(earning.balance.toString())
                                                setShowPayoutDialog(true)
                                            }}
                                            disabled={earning.balance <= 0 || !earning.payout_info}
                                            className="gap-1 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl disabled:opacity-50"
                                        >
                                            <Send className="w-3 h-3" />
                                            จ่ายเงิน
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredEarnings.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                        {earnings.length === 0 ? 'ยังไม่มี Instructor ที่มียอดค้างจ่าย' : 'ไม่พบข้อมูล'}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Recent Payouts */}
            <Card className="rounded-2xl border-0 shadow-sm">
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        ประวัติการจ่ายเงินล่าสุด
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {payoutHistory.length > 0 ? (
                        <div className="space-y-3">
                            {payoutHistory.map((payout) => (
                                <div key={payout.id} className="flex items-center justify-between p-4 rounded-xl bg-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {payout.profile?.full_name || 'Unknown'}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {payout.bank_name} • ****{payout.account_number?.slice(-4)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold text-emerald-600">฿{payout.amount.toLocaleString()}</p>
                                        <p className="text-xs text-slate-400">
                                            {new Date(payout.created_at).toLocaleDateString('th-TH', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-400">
                            <Banknote className="w-10 h-10 mx-auto mb-2 opacity-30" />
                            <p>ยังไม่มีประวัติการจ่ายเงิน</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Payout Dialog */}
            <Dialog open={showPayoutDialog} onOpenChange={setShowPayoutDialog}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Send className="w-5 h-5 text-emerald-500" />
                            บันทึกการจ่ายเงิน
                        </DialogTitle>
                        <DialogDescription>
                            จ่ายเงินให้ {selectedInstructor?.profile?.full_name || 'Instructor'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {/* Bank Info */}
                        {selectedInstructor?.payout_info && (
                            <div className="p-4 rounded-xl bg-slate-50 space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                    <CreditCard className="w-4 h-4 text-slate-400" />
                                    <span className="text-slate-600">โอนเข้าบัญชี:</span>
                                </div>
                                <p className="font-medium text-slate-800">{selectedInstructor.payout_info.bank_name}</p>
                                <p className="text-sm text-slate-600">
                                    {selectedInstructor.payout_info.account_name}
                                </p>
                                <p className="font-mono text-slate-700">
                                    {selectedInstructor.payout_info.account_number}
                                </p>
                            </div>
                        )}

                        {/* Current Balance */}
                        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-amber-700">ยอดค้างจ่าย:</span>
                                <span className="text-lg font-bold text-amber-700">
                                    ฿{(selectedInstructor?.balance || 0).toLocaleString()}
                                </span>
                            </div>
                        </div>

                        {/* Amount */}
                        <div className="space-y-2">
                            <Label>จำนวนเงินที่โอน (บาท) *</Label>
                            <Input
                                type="number"
                                placeholder="0.00"
                                value={payoutAmount}
                                onChange={(e) => setPayoutAmount(e.target.value)}
                                className="rounded-xl text-lg font-bold"
                            />
                        </div>

                        {/* Note */}
                        <div className="space-y-2">
                            <Label>หมายเหตุ (ถ้ามี)</Label>
                            <Textarea
                                placeholder="เช่น โอนผ่าน Mobile Banking..."
                                value={payoutNote}
                                onChange={(e) => setPayoutNote(e.target.value)}
                                className="rounded-xl"
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowPayoutDialog(false)} className="rounded-xl">
                            ยกเลิก
                        </Button>
                        <Button
                            onClick={handlePayout}
                            disabled={!payoutAmount || processing}
                            className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl gap-2"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    กำลังบันทึก...
                                </>
                            ) : (
                                <>
                                    <CheckCircle2 className="w-4 h-4" />
                                    ยืนยันการจ่ายเงิน
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
