'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Clock, CheckCircle2, XCircle, Eye, AlertCircle,
    FileText, ExternalLink, Facebook, Youtube, Twitter, Globe,
    Edit3, ThumbsUp, ThumbsDown, MoreHorizontal
} from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { updateApplicationStatus } from './actions'

interface Profile {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
    role: string
}

interface Application {
    id: string
    user_id: string
    bio: string
    expertise: string[]
    experience: string
    motivation: string
    portfolio_url: string | null
    social_links: {
        facebook?: string
        youtube?: string
        twitter?: string
        website?: string
    } | null
    status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'request_edit'
    admin_note: string | null
    created_at: string
    reviewed_at: string | null
    profiles: Profile
}

type QuickActionType = 'approve' | 'reject' | 'request_edit' | null

interface Props {
    applications: Application[]
}

export default function ApplicationsTable({ applications }: Props) {
    const [filter, setFilter] = useState<string>('all')
    const [selectedApp, setSelectedApp] = useState<Application | null>(null)
    const [adminNote, setAdminNote] = useState('')
    const [newStatus, setNewStatus] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    // Quick action states
    const [quickActionApp, setQuickActionApp] = useState<Application | null>(null)
    const [quickActionType, setQuickActionType] = useState<QuickActionType>(null)
    const [quickActionNote, setQuickActionNote] = useState('')

    const statusConfig: Record<string, { icon: typeof Clock, color: string, label: string }> = {
        pending: { icon: Clock, color: 'bg-amber-100 text-amber-700', label: 'รอพิจารณา' },
        under_review: { icon: FileText, color: 'bg-blue-100 text-blue-700', label: 'กำลังพิจารณา' },
        approved: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'อนุมัติแล้ว' },
        rejected: { icon: XCircle, color: 'bg-red-100 text-red-700', label: 'ไม่ผ่าน' },
        request_edit: { icon: Edit3, color: 'bg-orange-100 text-orange-700', label: 'ขอแก้ไขข้อมูล' }
    }

    const filteredApps = filter === 'all'
        ? applications
        : applications.filter(app => app.status === filter)

    const openReview = (app: Application) => {
        setSelectedApp(app)
        setAdminNote(app.admin_note || '')
        setNewStatus(app.status)
        setMessage({ type: '', text: '' })
    }

    // Quick action functions
    const openQuickAction = (app: Application, action: QuickActionType) => {
        setQuickActionApp(app)
        setQuickActionType(action)
        setQuickActionNote('')
        setMessage({ type: '', text: '' })
    }

    const closeQuickAction = () => {
        setQuickActionApp(null)
        setQuickActionType(null)
        setQuickActionNote('')
    }

    const handleQuickAction = async () => {
        if (!quickActionApp || !quickActionType) return

        setLoading(true)
        setMessage({ type: '', text: '' })

        let status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'request_edit'
        switch (quickActionType) {
            case 'approve':
                status = 'approved'
                break
            case 'reject':
                status = 'rejected'
                break
            case 'request_edit':
                status = 'request_edit'
                break
            default:
                return
        }

        const result = await updateApplicationStatus(
            quickActionApp.id,
            status,
            quickActionNote
        )

        if (result.success) {
            setMessage({ type: 'success', text: 'อัพเดทสถานะสำเร็จ' })
            setTimeout(() => {
                closeQuickAction()
                window.location.reload()
            }, 1000)
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setLoading(false)
    }

    const getQuickActionConfig = () => {
        switch (quickActionType) {
            case 'approve':
                return {
                    title: 'อนุมัติใบสมัคร',
                    description: 'ผู้สมัครจะได้รับสิทธิ์ Instructor ทันที',
                    placeholder: 'ยินดีต้อนรับสู่ทีม Instructor...',
                    buttonText: 'อนุมัติ',
                    buttonClass: 'bg-emerald-500 hover:bg-emerald-600',
                    icon: ThumbsUp
                }
            case 'reject':
                return {
                    title: 'ปฏิเสธใบสมัคร',
                    description: 'กรุณาระบุเหตุผลในการปฏิเสธ',
                    placeholder: 'เหตุผลในการปฏิเสธ...',
                    buttonText: 'ปฏิเสธ',
                    buttonClass: 'bg-red-500 hover:bg-red-600',
                    icon: ThumbsDown
                }
            case 'request_edit':
                return {
                    title: 'ขอแก้ไขข้อมูล',
                    description: 'ระบุข้อมูลที่ต้องการให้แก้ไข',
                    placeholder: 'กรุณาเพิ่มรายละเอียดเกี่ยวกับ...',
                    buttonText: 'ส่งคำขอแก้ไข',
                    buttonClass: 'bg-orange-500 hover:bg-orange-600',
                    icon: Edit3
                }
            default:
                return null
        }
    }

    const handleUpdateStatus = async () => {
        if (!selectedApp || !newStatus) return

        setLoading(true)
        setMessage({ type: '', text: '' })

        const result = await updateApplicationStatus(
            selectedApp.id,
            newStatus as 'pending' | 'approved' | 'rejected' | 'under_review' | 'request_edit',
            adminNote
        )

        if (result.success) {
            setMessage({ type: 'success', text: 'อัพเดทสถานะสำเร็จ' })
            setTimeout(() => {
                setSelectedApp(null)
                window.location.reload()
            }, 1000)
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setLoading(false)
    }

    if (applications.length === 0) {
        return (
            <div className="text-center py-12 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">ยังไม่มีใบสมัคร</p>
                <p className="text-sm mt-1">ใบสมัครใหม่จะแสดงที่นี่</p>
            </div>
        )
    }

    return (
        <>
            {/* Filter */}
            <div className="flex gap-2 mb-4 flex-wrap">
                <Button
                    variant={filter === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('all')}
                    className={filter === 'all' ? 'bg-rose-500 hover:bg-rose-600' : ''}
                >
                    ทั้งหมด ({applications.length})
                </Button>
                <Button
                    variant={filter === 'pending' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('pending')}
                    className={filter === 'pending' ? 'bg-amber-500 hover:bg-amber-600' : ''}
                >
                    รอพิจารณา ({applications.filter(a => a.status === 'pending').length})
                </Button>
                <Button
                    variant={filter === 'under_review' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('under_review')}
                    className={filter === 'under_review' ? 'bg-blue-500 hover:bg-blue-600' : ''}
                >
                    กำลังพิจารณา ({applications.filter(a => a.status === 'under_review').length})
                </Button>
                <Button
                    variant={filter === 'approved' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('approved')}
                    className={filter === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                >
                    อนุมัติแล้ว ({applications.filter(a => a.status === 'approved').length})
                </Button>
                <Button
                    variant={filter === 'rejected' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('rejected')}
                    className={filter === 'rejected' ? 'bg-red-500 hover:bg-red-600' : ''}
                >
                    ไม่ผ่าน ({applications.filter(a => a.status === 'rejected').length})
                </Button>
                <Button
                    variant={filter === 'request_edit' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilter('request_edit')}
                    className={filter === 'request_edit' ? 'bg-orange-500 hover:bg-orange-600' : ''}
                >
                    ขอแก้ไข ({applications.filter(a => a.status === 'request_edit').length})
                </Button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-100">
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">ผู้สมัคร</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">ความเชี่ยวชาญ</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">สถานะ</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">วันที่สมัคร</th>
                            <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredApps.map((app) => {
                            const status = statusConfig[app.status]
                            const StatusIcon = status.icon
                            const initials = (app.profiles?.full_name || app.profiles?.email || 'U')[0].toUpperCase()

                            return (
                                <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={app.profiles?.avatar_url || ''} />
                                                <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white">
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {app.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-xs text-slate-400">{app.profiles?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {app.expertise.slice(0, 3).map((exp, i) => (
                                                <Badge key={i} variant="secondary" className="text-[10px]">
                                                    {exp}
                                                </Badge>
                                            ))}
                                            {app.expertise.length > 3 && (
                                                <Badge variant="secondary" className="text-[10px]">
                                                    +{app.expertise.length - 3}
                                                </Badge>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <Badge className={`${status.color} gap-1`}>
                                            <StatusIcon className="w-3 h-3" />
                                            {status.label}
                                        </Badge>
                                    </td>
                                    <td className="py-3 px-4">
                                        <p className="text-sm text-slate-600">
                                            {new Date(app.created_at).toLocaleDateString('th-TH', {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {/* Quick action buttons for pending/under_review */}
                                            {(app.status === 'pending' || app.status === 'under_review' || app.status === 'request_edit') && (
                                                <>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openQuickAction(app, 'approve')}
                                                        className="gap-1 text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300"
                                                    >
                                                        <ThumbsUp className="w-4 h-4" />
                                                        <span className="hidden sm:inline">อนุมัติ</span>
                                                    </Button>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="outline" size="sm" className="px-2">
                                                                <MoreHorizontal className="w-4 h-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem onClick={() => openReview(app)}>
                                                                <Eye className="w-4 h-4 mr-2" />
                                                                ดูรายละเอียด
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => openQuickAction(app, 'request_edit')}
                                                                className="text-orange-600"
                                                            >
                                                                <Edit3 className="w-4 h-4 mr-2" />
                                                                ขอแก้ไขข้อมูล
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => openQuickAction(app, 'reject')}
                                                                className="text-red-600"
                                                            >
                                                                <ThumbsDown className="w-4 h-4 mr-2" />
                                                                ปฏิเสธ
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </>
                                            )}
                                            {/* Only show view button for approved/rejected */}
                                            {(app.status === 'approved' || app.status === 'rejected') && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => openReview(app)}
                                                    className="gap-1"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                    ดูรายละเอียด
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Review Dialog */}
            <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-rose-500" />
                            พิจารณาใบสมัคร
                        </DialogTitle>
                        <DialogDescription>
                            ตรวจสอบข้อมูลและอนุมัติหรือปฏิเสธใบสมัคร
                        </DialogDescription>
                    </DialogHeader>

                    {selectedApp && (
                        <div className="space-y-4">
                            {/* Applicant Info */}
                            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50">
                                <Avatar className="h-16 w-16">
                                    <AvatarImage src={selectedApp.profiles?.avatar_url || ''} />
                                    <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white text-xl">
                                        {(selectedApp.profiles?.full_name || 'U')[0].toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-bold text-lg text-slate-800">
                                        {selectedApp.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                    </p>
                                    <p className="text-sm text-slate-500">{selectedApp.profiles?.email}</p>
                                    <p className="text-xs text-slate-400 mt-1">
                                        สมัครเมื่อ: {new Date(selectedApp.created_at).toLocaleDateString('th-TH', {
                                            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                                        })}
                                    </p>
                                </div>
                            </div>

                            {/* Application Details */}
                            <div className="space-y-3">
                                <div className="p-4 rounded-xl bg-slate-50">
                                    <p className="text-xs text-slate-500 mb-1 font-medium">ประวัติโดยย่อ</p>
                                    <p className="text-sm text-slate-700">{selectedApp.bio}</p>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50">
                                    <p className="text-xs text-slate-500 mb-2 font-medium">ความเชี่ยวชาญ</p>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedApp.expertise.map((exp, i) => (
                                            <Badge key={i} variant="secondary">{exp}</Badge>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50">
                                    <p className="text-xs text-slate-500 mb-1 font-medium">ประสบการณ์การสอน</p>
                                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedApp.experience}</p>
                                </div>

                                <div className="p-4 rounded-xl bg-slate-50">
                                    <p className="text-xs text-slate-500 mb-1 font-medium">เหตุผลที่ต้องการเป็น Instructor</p>
                                    <p className="text-sm text-slate-700">{selectedApp.motivation}</p>
                                </div>

                                {/* Social Links */}
                                {(selectedApp.portfolio_url || selectedApp.social_links) && (
                                    <div className="p-4 rounded-xl bg-slate-50">
                                        <p className="text-xs text-slate-500 mb-2 font-medium">ลิงก์</p>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedApp.portfolio_url && (
                                                <a href={selectedApp.portfolio_url} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-sm hover:bg-slate-300">
                                                    <ExternalLink className="w-3 h-3" />
                                                    Portfolio
                                                </a>
                                            )}
                                            {selectedApp.social_links?.facebook && (
                                                <a href={selectedApp.social_links.facebook} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm hover:bg-blue-200">
                                                    <Facebook className="w-3 h-3" />
                                                    Facebook
                                                </a>
                                            )}
                                            {selectedApp.social_links?.youtube && (
                                                <a href={selectedApp.social_links.youtube} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 text-red-700 text-sm hover:bg-red-200">
                                                    <Youtube className="w-3 h-3" />
                                                    YouTube
                                                </a>
                                            )}
                                            {selectedApp.social_links?.twitter && (
                                                <a href={selectedApp.social_links.twitter} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-sm hover:bg-sky-200">
                                                    <Twitter className="w-3 h-3" />
                                                    Twitter
                                                </a>
                                            )}
                                            {selectedApp.social_links?.website && (
                                                <a href={selectedApp.social_links.website} target="_blank" rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-200 text-slate-700 text-sm hover:bg-slate-300">
                                                    <Globe className="w-3 h-3" />
                                                    Website
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Admin Actions */}
                            <div className="border-t border-slate-100 pt-4 space-y-4">
                                <div className="space-y-2">
                                    <Label>สถานะ</Label>
                                    <Select value={newStatus} onValueChange={setNewStatus}>
                                        <SelectTrigger className="rounded-xl">
                                            <SelectValue placeholder="เลือกสถานะ" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pending">รอพิจารณา</SelectItem>
                                            <SelectItem value="under_review">กำลังพิจารณา</SelectItem>
                                            <SelectItem value="request_edit">ขอแก้ไขข้อมูล</SelectItem>
                                            <SelectItem value="approved">อนุมัติ</SelectItem>
                                            <SelectItem value="rejected">ไม่ผ่าน</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>หมายเหตุสำหรับผู้สมัคร (ไม่บังคับ)</Label>
                                    <Textarea
                                        value={adminNote}
                                        onChange={(e) => setAdminNote(e.target.value)}
                                        placeholder="เช่น เหตุผลที่อนุมัติ/ปฏิเสธ หรือคำแนะนำ..."
                                        className="min-h-[80px] rounded-xl"
                                    />
                                </div>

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

                            <DialogFooter className="gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedApp(null)}
                                    className="rounded-xl"
                                >
                                    ปิด
                                </Button>
                                <Button
                                    onClick={handleUpdateStatus}
                                    disabled={loading || !newStatus}
                                    className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl"
                                >
                                    {loading ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Quick Action Dialog */}
            <Dialog open={!!quickActionApp && !!quickActionType} onOpenChange={() => closeQuickAction()}>
                <DialogContent className="max-w-md">
                    {(() => {
                        const config = getQuickActionConfig()
                        if (!config || !quickActionApp) return null
                        const ActionIcon = config.icon

                        return (
                            <>
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                        <ActionIcon className={`w-5 h-5 ${quickActionType === 'approve' ? 'text-emerald-500' :
                                            quickActionType === 'reject' ? 'text-red-500' : 'text-orange-500'
                                            }`} />
                                        {config.title}
                                    </DialogTitle>
                                    <DialogDescription>
                                        {config.description}
                                    </DialogDescription>
                                </DialogHeader>

                                {/* Applicant summary */}
                                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={quickActionApp.profiles?.avatar_url || ''} />
                                        <AvatarFallback className="bg-gradient-to-br from-rose-400 to-pink-500 text-white">
                                            {(quickActionApp.profiles?.full_name || 'U')[0].toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium text-slate-800">
                                            {quickActionApp.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                        </p>
                                        <p className="text-xs text-slate-400">{quickActionApp.profiles?.email}</p>
                                    </div>
                                </div>

                                {/* Note input */}
                                <div className="space-y-2">
                                    <Label>
                                        {quickActionType === 'reject' ? 'เหตุผลในการปฏิเสธ *' :
                                            quickActionType === 'request_edit' ? 'ข้อมูลที่ต้องแก้ไข *' :
                                                'หมายเหตุ (ไม่บังคับ)'}
                                    </Label>
                                    <Textarea
                                        value={quickActionNote}
                                        onChange={(e) => setQuickActionNote(e.target.value)}
                                        placeholder={config.placeholder}
                                        className="min-h-[100px] rounded-xl"
                                    />
                                </div>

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

                                <DialogFooter className="gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={closeQuickAction}
                                        className="rounded-xl"
                                    >
                                        ยกเลิก
                                    </Button>
                                    <Button
                                        onClick={handleQuickAction}
                                        disabled={loading || ((quickActionType === 'reject' || quickActionType === 'request_edit') && !quickActionNote.trim())}
                                        className={`${config.buttonClass} text-white rounded-xl`}
                                    >
                                        {loading ? 'กำลังดำเนินการ...' : config.buttonText}
                                    </Button>
                                </DialogFooter>
                            </>
                        )
                    })()}
                </DialogContent>
            </Dialog>
        </>
    )
}
