'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { Label } from '@/components/ui/label'
import {
    GraduationCap, CheckCircle2, AlertCircle, Pause,
    Settings, Trash2, BookOpen, Users, Star
} from 'lucide-react'
import { updateInstructorProfile, deleteInstructorProfile } from './actions'

interface Profile {
    id: string
    email: string
    full_name: string | null
    avatar_url: string | null
}

interface InstructorProfile {
    id: string
    user_id: string
    bio: string | null
    expertise: string[] | null
    experience: string | null
    status: 'active' | 'inactive' | 'suspended'
    total_courses: number
    total_students: number
    rating: number
    created_at: string
    profiles: Profile
}

interface Props {
    instructors: InstructorProfile[]
}

export default function InstructorsTable({ instructors }: Props) {
    const [selectedInstructor, setSelectedInstructor] = useState<InstructorProfile | null>(null)
    const [newStatus, setNewStatus] = useState<string>('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    const statusConfig: Record<string, { icon: typeof CheckCircle2, color: string, label: string }> = {
        active: { icon: CheckCircle2, color: 'bg-emerald-100 text-emerald-700', label: 'ใช้งาน' },
        inactive: { icon: Pause, color: 'bg-slate-100 text-slate-700', label: 'ไม่ใช้งาน' },
        suspended: { icon: AlertCircle, color: 'bg-red-100 text-red-700', label: 'ระงับ' }
    }

    const openEdit = (instructor: InstructorProfile) => {
        setSelectedInstructor(instructor)
        setNewStatus(instructor.status)
        setMessage({ type: '', text: '' })
        setShowDeleteConfirm(false)
    }

    const handleUpdateStatus = async () => {
        if (!selectedInstructor || !newStatus) return

        setLoading(true)
        setMessage({ type: '', text: '' })

        const result = await updateInstructorProfile(selectedInstructor.id, {
            status: newStatus as 'active' | 'inactive' | 'suspended'
        })

        if (result.success) {
            setMessage({ type: 'success', text: 'อัพเดทสถานะสำเร็จ' })
            setTimeout(() => {
                setSelectedInstructor(null)
                window.location.reload()
            }, 1000)
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setLoading(false)
    }

    const handleDelete = async () => {
        if (!selectedInstructor) return

        setLoading(true)
        setMessage({ type: '', text: '' })

        const result = await deleteInstructorProfile(selectedInstructor.id)

        if (result.success) {
            setMessage({ type: 'success', text: 'ลบ Instructor สำเร็จ' })
            setTimeout(() => {
                setSelectedInstructor(null)
                window.location.reload()
            }, 1000)
        } else {
            setMessage({ type: 'error', text: result.error || 'เกิดข้อผิดพลาด' })
        }

        setLoading(false)
    }

    if (instructors.length === 0) {
        return (
            <div className="text-center py-12 text-slate-400">
                <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">ยังไม่มี Instructor</p>
                <p className="text-sm mt-1">Instructor ที่ได้รับอนุมัติจะแสดงที่นี่</p>
            </div>
        )
    }

    return (
        <>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-slate-100">
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">Instructor</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">ความเชี่ยวชาญ</th>
                            <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500">คอร์ส</th>
                            <th className="text-center py-3 px-4 text-xs font-semibold text-slate-500">นักเรียน</th>
                            <th className="text-left py-3 px-4 text-xs font-semibold text-slate-500">สถานะ</th>
                            <th className="text-right py-3 px-4 text-xs font-semibold text-slate-500">จัดการ</th>
                        </tr>
                    </thead>
                    <tbody>
                        {instructors.map((instructor) => {
                            const status = statusConfig[instructor.status] || statusConfig.active
                            const StatusIcon = status.icon
                            const initials = (instructor.profiles?.full_name || instructor.profiles?.email || 'U')[0].toUpperCase()

                            return (
                                <tr key={instructor.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                                    <td className="py-3 px-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={instructor.profiles?.avatar_url || ''} />
                                                <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                                                    {initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {instructor.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-xs text-slate-400">{instructor.profiles?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {instructor.expertise?.slice(0, 3).map((exp, i) => (
                                                <Badge key={i} variant="secondary" className="text-[10px]">
                                                    {exp}
                                                </Badge>
                                            ))}
                                            {(instructor.expertise?.length || 0) > 3 && (
                                                <Badge variant="secondary" className="text-[10px]">
                                                    +{(instructor.expertise?.length || 0) - 3}
                                                </Badge>
                                            )}
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <BookOpen className="w-4 h-4 text-slate-400" />
                                            <span className="text-sm font-medium text-slate-600">{instructor.total_courses}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <Users className="w-4 h-4 text-slate-400" />
                                            <span className="text-sm font-medium text-slate-600">{instructor.total_students}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-4">
                                        <Badge className={`${status.color} gap-1`}>
                                            <StatusIcon className="w-3 h-3" />
                                            {status.label}
                                        </Badge>
                                    </td>
                                    <td className="py-3 px-4 text-right">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => openEdit(instructor)}
                                            className="gap-1"
                                        >
                                            <Settings className="w-4 h-4" />
                                            จัดการ
                                        </Button>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!selectedInstructor} onOpenChange={() => setSelectedInstructor(null)}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-rose-500" />
                            จัดการ Instructor
                        </DialogTitle>
                        <DialogDescription>
                            เปลี่ยนสถานะหรือลบ Instructor
                        </DialogDescription>
                    </DialogHeader>

                    {selectedInstructor && !showDeleteConfirm && (
                        <div className="space-y-4">
                            {/* Instructor Info */}
                            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50">
                                <Avatar className="h-14 w-14">
                                    <AvatarImage src={selectedInstructor.profiles?.avatar_url || ''} />
                                    <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                                        {(selectedInstructor.profiles?.full_name || 'U')[0].toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-bold text-slate-800">
                                        {selectedInstructor.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                    </p>
                                    <p className="text-sm text-slate-500">{selectedInstructor.profiles?.email}</p>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="grid grid-cols-3 gap-3">
                                <div className="p-3 rounded-xl bg-slate-50 text-center">
                                    <BookOpen className="w-5 h-5 mx-auto text-violet-500 mb-1" />
                                    <p className="text-lg font-bold text-slate-800">{selectedInstructor.total_courses}</p>
                                    <p className="text-xs text-slate-500">คอร์ส</p>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 text-center">
                                    <Users className="w-5 h-5 mx-auto text-blue-500 mb-1" />
                                    <p className="text-lg font-bold text-slate-800">{selectedInstructor.total_students}</p>
                                    <p className="text-xs text-slate-500">นักเรียน</p>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-50 text-center">
                                    <Star className="w-5 h-5 mx-auto text-amber-500 mb-1" />
                                    <p className="text-lg font-bold text-slate-800">{selectedInstructor.rating.toFixed(1)}</p>
                                    <p className="text-xs text-slate-500">คะแนน</p>
                                </div>
                            </div>

                            {/* Status */}
                            <div className="space-y-2">
                                <Label>สถานะ</Label>
                                <Select value={newStatus} onValueChange={setNewStatus}>
                                    <SelectTrigger className="rounded-xl">
                                        <SelectValue placeholder="เลือกสถานะ" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">ใช้งาน</SelectItem>
                                        <SelectItem value="inactive">ไม่ใช้งาน</SelectItem>
                                        <SelectItem value="suspended">ระงับ</SelectItem>
                                    </SelectContent>
                                </Select>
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

                            <DialogFooter className="gap-2 flex-col sm:flex-row">
                                <Button
                                    variant="destructive"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="gap-1 w-full sm:w-auto"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    ลบ Instructor
                                </Button>
                                <div className="flex-1" />
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedInstructor(null)}
                                    className="rounded-xl"
                                >
                                    ปิด
                                </Button>
                                <Button
                                    onClick={handleUpdateStatus}
                                    disabled={loading}
                                    className="bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-xl"
                                >
                                    {loading ? 'กำลังบันทึก...' : 'บันทึก'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}

                    {selectedInstructor && showDeleteConfirm && (
                        <div className="space-y-4">
                            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-center">
                                <Trash2 className="w-12 h-12 text-red-500 mx-auto mb-3" />
                                <p className="font-bold text-red-800 mb-1">ยืนยันการลบ Instructor</p>
                                <p className="text-sm text-red-600">
                                    การลบจะทำให้ผู้ใช้นี้ไม่สามารถสร้างหรือจัดการคอร์สได้อีก
                                </p>
                                <p className="text-xs text-red-500 mt-2">
                                    {selectedInstructor.profiles?.email}
                                </p>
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
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="rounded-xl"
                                >
                                    ยกเลิก
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={handleDelete}
                                    disabled={loading}
                                    className="gap-1"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    {loading ? 'กำลังลบ...' : 'ยืนยันลบ'}
                                </Button>
                            </DialogFooter>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
