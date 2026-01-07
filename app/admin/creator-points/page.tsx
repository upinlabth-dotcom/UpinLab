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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Coins, Users, TrendingUp, Gift, Search, Plus, RefreshCw,
    Loader2, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownRight
} from 'lucide-react'

interface InstructorPoints {
    id: string
    instructor_id: string
    balance: number
    total_earned: number
    total_spent: number
    instructor_profile: {
        id: string
        user_id: string
        profiles: {
            full_name: string
            email: string
            avatar_url: string
        }
    }
}

interface PointTransaction {
    id: string
    instructor_id: string
    amount: number
    type: string
    description: string
    created_at: string
}

export default function AdminCreatorPointsPage() {
    const [instructorPoints, setInstructorPoints] = useState<InstructorPoints[]>([])
    const [transactions, setTransactions] = useState<PointTransaction[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showGrantDialog, setShowGrantDialog] = useState(false)
    const [selectedInstructor, setSelectedInstructor] = useState<InstructorPoints | null>(null)
    const [grantAmount, setGrantAmount] = useState('')
    const [grantReason, setGrantReason] = useState('')
    const [grantType, setGrantType] = useState('admin_grant')
    const [granting, setGranting] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    const supabase = createClient()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        setLoading(true)
        try {
            // Fetch instructor points with profiles
            const { data: points, error: pointsError } = await supabase
                .from('instructor_points')
                .select(`
                    *,
                    instructor_profile:instructor_profiles(
                        id,
                        user_id,
                        profiles(full_name, email, avatar_url)
                    )
                `)
                .order('balance', { ascending: false })

            if (pointsError) throw pointsError
            setInstructorPoints(points || [])

            // Fetch recent transactions
            const { data: txns, error: txnError } = await supabase
                .from('point_transactions')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(50)

            if (txnError) throw txnError
            setTransactions(txns || [])

        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    async function handleGrantPoints() {
        if (!selectedInstructor || !grantAmount) return

        setGranting(true)
        setMessage({ type: '', text: '' })

        try {
            const { data, error } = await supabase.rpc('grant_instructor_points', {
                p_instructor_id: selectedInstructor.instructor_id,
                p_amount: parseInt(grantAmount),
                p_type: grantType,
                p_description: grantReason || `แอดมินให้แต้ม: ${grantAmount} แต้ม`
            })

            if (error) throw error

            setMessage({ type: 'success', text: `ให้แต้มสำเร็จ! ${grantAmount} แต้ม` })
            setShowGrantDialog(false)
            setSelectedInstructor(null)
            setGrantAmount('')
            setGrantReason('')
            fetchData()

        } catch (error: any) {
            setMessage({ type: 'error', text: error.message || 'เกิดข้อผิดพลาด' })
        } finally {
            setGranting(false)
        }
    }

    const filteredInstructors = instructorPoints.filter(ip => {
        const name = ip.instructor_profile?.profiles?.full_name || ''
        const email = ip.instructor_profile?.profiles?.email || ''
        return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               email.toLowerCase().includes(searchTerm.toLowerCase())
    })

    const totalPoints = instructorPoints.reduce((sum, ip) => sum + ip.balance, 0)
    const totalEarned = instructorPoints.reduce((sum, ip) => sum + ip.total_earned, 0)
    const totalSpent = instructorPoints.reduce((sum, ip) => sum + ip.total_spent, 0)

    const typeLabels: { [key: string]: { label: string; color: string } } = {
        'sales_bonus': { label: 'โบนัสยอดขาย', color: 'bg-emerald-100 text-emerald-700' },
        'review_bonus': { label: 'โบนัสรีวิว', color: 'bg-blue-100 text-blue-700' },
        'completion_bonus': { label: 'โบนัส Completion', color: 'bg-purple-100 text-purple-700' },
        'admin_grant': { label: 'แอดมินให้', color: 'bg-amber-100 text-amber-700' },
        'promotion_spend': { label: 'ใช้โปรโมท', color: 'bg-rose-100 text-rose-700' },
        'refund': { label: 'คืนแต้ม', color: 'bg-slate-100 text-slate-700' },
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
            </div>
        )
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Creator Points</h1>
                    <p className="text-slate-500">จัดการแต้มสำหรับผู้สอน</p>
                </div>
                <Button onClick={fetchData} variant="outline" className="gap-2">
                    <RefreshCw className="w-4 h-4" />
                    รีเฟรช
                </Button>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-4 rounded-xl flex items-center gap-3 ${
                    message.type === 'success'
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

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                                <Coins className="w-6 h-6 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">แต้มรวมในระบบ</p>
                                <p className="text-2xl font-bold text-slate-800">{totalPoints.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                <ArrowUpRight className="w-6 h-6 text-emerald-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">แต้มที่ได้รับทั้งหมด</p>
                                <p className="text-2xl font-bold text-emerald-600">+{totalEarned.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center">
                                <ArrowDownRight className="w-6 h-6 text-rose-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">แต้มที่ใช้ไปทั้งหมด</p>
                                <p className="text-2xl font-bold text-rose-600">-{totalSpent.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                                <Users className="w-6 h-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">ผู้สอนที่มีแต้ม</p>
                                <p className="text-2xl font-bold text-slate-800">{instructorPoints.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Instructor Points Table */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle>แต้มผู้สอน</CardTitle>
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="ค้นหาผู้สอน..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ผู้สอน</TableHead>
                                <TableHead className="text-right">แต้มคงเหลือ</TableHead>
                                <TableHead className="text-right">ได้รับทั้งหมด</TableHead>
                                <TableHead className="text-right">ใช้ไปทั้งหมด</TableHead>
                                <TableHead className="text-right">จัดการ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredInstructors.map((ip) => (
                                <TableRow key={ip.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center text-white font-bold">
                                                {(ip.instructor_profile?.profiles?.full_name || 'U')[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">
                                                    {ip.instructor_profile?.profiles?.full_name || 'ไม่ระบุชื่อ'}
                                                </p>
                                                <p className="text-sm text-slate-500">
                                                    {ip.instructor_profile?.profiles?.email || ''}
                                                </p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="font-bold text-amber-600">{ip.balance.toLocaleString()}</span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="text-emerald-600">+{ip.total_earned.toLocaleString()}</span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <span className="text-rose-600">-{ip.total_spent.toLocaleString()}</span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            onClick={() => {
                                                setSelectedInstructor(ip)
                                                setShowGrantDialog(true)
                                            }}
                                            className="gap-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                                        >
                                            <Gift className="w-3 h-3" />
                                            ให้แต้ม
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredInstructors.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                        ไม่พบข้อมูล
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
                <CardHeader>
                    <CardTitle>ธุรกรรมล่าสุด</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>วันที่</TableHead>
                                <TableHead>ประเภท</TableHead>
                                <TableHead>รายละเอียด</TableHead>
                                <TableHead className="text-right">จำนวน</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((txn) => (
                                <TableRow key={txn.id}>
                                    <TableCell className="text-slate-500">
                                        {new Date(txn.created_at).toLocaleString('th-TH', {
                                            dateStyle: 'short',
                                            timeStyle: 'short'
                                        })}
                                    </TableCell>
                                    <TableCell>
                                        <Badge className={typeLabels[txn.type]?.color || 'bg-slate-100 text-slate-700'}>
                                            {typeLabels[txn.type]?.label || txn.type}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-slate-600">
                                        {txn.description || '-'}
                                    </TableCell>
                                    <TableCell className="text-right font-bold">
                                        <span className={txn.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                                            {txn.amount >= 0 ? '+' : ''}{txn.amount.toLocaleString()}
                                        </span>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {transactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-8 text-slate-500">
                                        ยังไม่มีธุรกรรม
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Grant Points Dialog */}
            <Dialog open={showGrantDialog} onOpenChange={setShowGrantDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>ให้แต้มผู้สอน</DialogTitle>
                        <DialogDescription>
                            ให้แต้มให้กับ {selectedInstructor?.instructor_profile?.profiles?.full_name || 'ผู้สอน'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>จำนวนแต้ม *</Label>
                            <Input
                                type="number"
                                placeholder="เช่น 100"
                                value={grantAmount}
                                onChange={(e) => setGrantAmount(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>ประเภท</Label>
                            <Select value={grantType} onValueChange={setGrantType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="admin_grant">แอดมินให้</SelectItem>
                                    <SelectItem value="sales_bonus">โบนัสยอดขาย</SelectItem>
                                    <SelectItem value="review_bonus">โบนัสรีวิว</SelectItem>
                                    <SelectItem value="completion_bonus">โบนัส Completion</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>เหตุผล/หมายเหตุ</Label>
                            <Textarea
                                placeholder="ระบุเหตุผลในการให้แต้ม..."
                                value={grantReason}
                                onChange={(e) => setGrantReason(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setShowGrantDialog(false)}>
                            ยกเลิก
                        </Button>
                        <Button
                            onClick={handleGrantPoints}
                            disabled={!grantAmount || granting}
                            className="bg-gradient-to-r from-amber-500 to-orange-500 text-white"
                        >
                            {granting ? (
                                <>
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                    กำลังดำเนินการ...
                                </>
                            ) : (
                                <>
                                    <Gift className="w-4 h-4 mr-2" />
                                    ให้แต้ม
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
