'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    Clock, CheckCircle2, XCircle, Phone, Building2,
    CreditCard, User, AlertCircle, ThumbsUp, ThumbsDown, Eye
} from 'lucide-react'
import { updatePayoutStatus } from './actions'

const THAI_BANKS: Record<string, string> = {
    kbank: 'ธนาคารกสิกรไทย',
    scb: 'ธนาคารไทยพาณิชย์',
    ktb: 'ธนาคารกรุงไทย',
    bbl: 'ธนาคารกรุงเทพ',
    bay: 'ธนาคารกรุงศรีอยุธยา',
    tmb: 'ธนาคารทหารไทยธนชาต (TTB)',
    gsb: 'ธนาคารออมสิน',
    baac: 'ธนาคาร ธ.ก.ส.',
    kiatnakin: 'ธนาคารเกียรตินาคินภัทร',
    cimb: 'ธนาคาร CIMB Thai',
    uob: 'ธนาคาร UOB',
    lhbank: 'ธนาคารแลนด์ แอนด์ เฮ้าส์',
}

interface Profile {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    phone: string | null
}

interface PayoutInfo {
    id: string
    user_id: string
    bank_name: string
    account_number: string
    account_name: string
    status: 'pending' | 'approved' | 'rejected'
    is_active: boolean
    admin_note: string | null
    phone_verified: boolean
    verified_phone: string | null
    created_at: string
    reviewed_at: string | null
    profiles: Profile
}

interface Props {
    payouts: PayoutInfo[]
}

export default function PayoutApprovalTable({ payouts }: Props) {
    const [filter, setFilter] = useState<string>('all')
    const [selectedPayout, setSelectedPayout] = useState<PayoutInfo | null>(null)
    const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
    const [adminNote, setAdminNote] = useState('')
    const [phoneVerified, setPhoneVerified] = useState(false)
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    const statusConfig: Record<string, { icon: typeof Clock, color: string, label: string }> = {
        pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'รอพิจารณา' },
        approved: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'อนุมัติแล้ว' },
        rejected: { icon: XCircle, color: 'bg-red-100 text-red-700', label: 'ไม่อนุมัติ' }
    }

    const filteredPayouts = filter === 'all'
        ? payouts
        : payouts.filter(p => p.status === filter)

    const openAction = (payout: PayoutInfo, action: 'approve' | 'reject') => {
        setSelectedPayout(payout)
        setActionType(action)
        setAdminNote('')
        setPhoneVerified(false)
        setMessage({ type: '', text: '' })
    }

    const handleAction = async () => {
        if (!selectedPayout || !actionType) return

        if (actionType === 'approve' && !phoneVerified) {
            setMessage({ type: 'error', text: 'กรุณายืนยันว่าได้โทรหาเจ้าของบัญชีแล้ว' })
            return
        }

        if (actionType === 'reject' && !adminNote.trim()) {
            setMessage({ type: 'error', text: 'กรุณาระบุเหตุผลในการปฏิเสธ' })
            return
        }

        setLoading(true)
        setMessage({ type: '', text: '' })

        const result = await updatePayoutStatus(
            selectedPayout.id,
            actionType === 'approve' ? 'approved' : 'rejected',
            adminNote,
            phoneVerified
        )

        if (result.success) {
            setMessage({ type: 'success', text: actionType === 'approve' ? 'อนุมัติสำเร็จ' : 'ปฏิเสธสำเร็จ' })
            setTimeout(() => {
                setSelectedPayout(null)
                setActionType(null)
                window.location.reload()
            }, 1000)
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setLoading(false)
    }

    if (payouts.length === 0) {
        return (
            <div className="text-center py-12 text-slate-400">
                <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">ยังไม่มีคำขอ</p>
                <p className="text-sm mt-1">คำขอเปลี่ยนบัญชีจะแสดงที่นี่</p>
            </div>
        )
    }

    return (
        <>
            {/* Filters */}
            <div className="flex gap-2 mb-4 flex-wrap">
                <Button
                    variant={filter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('all')}
                    className={filter === 'all' ? 'bg-rose-500 hover:bg-rose-600' : ''}
                >
                    ทั้งหมด ({payouts.length})
                </Button>
                <Button
                    variant={filter === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('pending')}
                    className={filter === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : ''}
                >
                    รอพิจารณา ({payouts.filter(p => p.status === 'pending').length})
                </Button>
                <Button
                    variant={filter === 'approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('approved')}
                    className={filter === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                >
                    อนุมัติแล้ว ({payouts.filter(p => p.status === 'approved').length})
                </Button>
                <Button
                    variant={filter === 'rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('rejected')}
                    className={filter === 'rejected' ? 'bg-red-500 hover:bg-red-600' : ''}
                >
                    ปฏิเสธ ({payouts.filter(p => p.status === 'rejected').length})
                </Button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-100">
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">ผู้ขอ</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">บัญชีธนาคาร</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">เบอร์โทร</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">สถานะ</th>
                            <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPayouts.map((payout) => {
                            const status = statusConfig[payout.status]
                            const StatusIcon = status.icon
                            const initials = (payout.profiles?.full_name || payout.profiles?.email || 'U')[0].toUpperCase()

                            return (
                                <tr key={payout.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={payout.profiles?.avatar_url || ''} />
                                                <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white">
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {payout.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-xs text-slate-400">{payout.profiles?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">
                                                {THAI_BANKS[payout.bank_name] || payout.bank_name}
                                            </p>
                                            <p className="text-xs text-slate-500 font-mono">
                                                {payout.account_number}
                                            </p>
                                            <p className="text-xs text-slate-400">{payout.account_name}</p>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-1 text-sm">
                                            <Phone className="w-3 h-3 text-slate-400" />
                                            <span className="text-slate-600">
                                                {payout.verified_phone || payout.profiles?.phone || '-'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <Badge className={`${status.color} gap-1`}>
                                            <StatusIcon className="w-3 h-3" />
                                            {status.label}
                                        </Badge>
                                        {payout.is_active && (
                                            <Badge className="ml-1 bg-blue-100 text-blue-700">ใช้งานอยู่</Badge>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        {payout.status === 'pending' ? (
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => openAction(payout, 'approve')}
                                                    className="gap-1 bg-emerald-500 hover:bg-emerald-600 text-white"
                                                >
                                                    <ThumbsUp className="w-4 h-4" />
                                                    <span className="hidden sm:inline">อนุมัติ</span>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => openAction(payout, 'reject')}
                                                    className="gap-1 text-red-600 border-red-200 hover:bg-red-50"
                                                >
                                                    <ThumbsDown className="w-4 h-4" />
                                                    <span className="hidden sm:inline">ปฏิเสธ</span>
                                                </Button>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                {payout.reviewed_at && new Date(payout.reviewed_at).toLocaleDateString('th-TH')}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Action Dialog */}
            <Dialog open={!!selectedPayout && !!actionType} onOpenChange={() => { setSelectedPayout(null); setActionType(null); }}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            {actionType === 'approve' ? (
                                <>
                                    <ThumbsUp className="w-5 h-5 text-emerald-500" />
                                    อนุมัติบัญชี
                                </>
                            ) : (
                                <>
                                    <ThumbsDown className="w-5 h-5 text-red-500" />
                                    ปฏิเสธคำขอ
                                </>
                            )}
                        </DialogTitle>
                        <DialogDescription>
                            {actionType === 'approve'
                                ? 'ยืนยันว่าได้โทรตรวจสอบตัวตนแล้ว'
                                : 'กรุณาระบุเหตุผลในการปฏิเสธ'
                            }
                        </DialogDescription>
                    </DialogHeader>

                    {selectedPayout && (
                        <div className="space-y-4">
                            {/* Requester Info */}
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={selectedPayout.profiles?.avatar_url || ''} />
                                    <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white">
                                        {(selectedPayout.profiles?.full_name || 'U')[0].toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-medium text-slate-800">
                                        {selectedPayout.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                    </p>
                                    <p className="text-xs text-slate-400">{selectedPayout.profiles?.email}</p>
                                </div>
                            </div>

                            {/* Bank Info */}
                            <div className="p-4 rounded-xl bg-slate-50 space-y-2">
                                <div className="flex items-center gap-2">
                                    <Building2 className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm font-medium">
                                        {THAI_BANKS[selectedPayout.bank_name] || selectedPayout.bank_name}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm font-mono">{selectedPayout.account_number}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm">{selectedPayout.account_name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="w-4 h-4 text-slate-400" />
                                    <span className="text-sm font-medium text-emerald-600">
                                        {selectedPayout.verified_phone || selectedPayout.profiles?.phone || '-'}
                                    </span>
                                </div>
                            </div>

                            {/* Approve: Phone verification checkbox */}
                            {actionType === 'approve' && (
                                <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                                    <Checkbox
                                        id="phone-verified"
                                        checked={phoneVerified}
                                        onCheckedChange={(checked) => setPhoneVerified(checked as boolean)}
                                        className="mt-0.5"
                                    />
                                    <label htmlFor="phone-verified" className="text-sm text-emerald-800 cursor-pointer">
                                        <span className="font-medium">ยืนยันว่าได้โทรหาเจ้าของบัญชีแล้ว</span>
                                        <p className="text-emerald-600 mt-1">
                                            ตรวจสอบแล้วว่าข้อมูลบัญชีถูกต้องตรงกับที่เจ้าตัวแจ้ง
                                        </p>
                                    </label>
                                </div>
                            )}

                            {/* Admin Note */}
                            <div className="space-y-2">
                                <Label>
                                    {actionType === 'reject' ? 'เหตุผลในการปฏิเสธ *' : 'หมายเหตุ (ไม่บังคับ)'}
                                </Label>
                                <Textarea
                                    value={adminNote}
                                    onChange={(e) => setAdminNote(e.target.value)}
                                    placeholder={actionType === 'reject' ? 'ระบุเหตุผล...' : 'หมายเหตุเพิ่มเติม...'}
                                    className="min-h-[80px] rounded-xl"
                                />
                            </div>

                            {/* Message */}
                            {message.text && (
                                <div className={`p-3 rounded-xl flex items-center gap-2 text-sm ${message.type === 'success'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}>
                                    {message.type === 'success' ? (
                                        <CheckCircle2 className="w-4 h-4" />
                                    ) : (
                                        <AlertCircle className="w-4 h-4" />
                                    )}
                                    {message.text}
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter className="gap-2">
                        <Button
                            variant="outline"
                            onClick={() => { setSelectedPayout(null); setActionType(null); }}
                            className="rounded-xl"
                        >
                            ยกเลิก
                        </Button>
                        <Button
                            onClick={handleAction}
                            disabled={loading}
                            className={`rounded-xl ${actionType === 'approve'
                                ? 'bg-emerald-500 hover:bg-emerald-600'
                                : 'bg-red-500 hover:bg-red-600'
                                } text-white`}
                        >
                            {loading ? 'กำลังดำเนินการ...' : actionType === 'approve' ? 'อนุมัติ' : 'ปฏิเสธ'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
