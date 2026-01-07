'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import Link from 'next/link'
import {
    Users, BookOpen, DollarSign, TrendingUp, TrendingDown,
    Package, Info, Crown, Sparkles, ArrowRight, Calendar,
    ShoppingCart, UserPlus, Target, Percent
} from 'lucide-react'

interface DashboardStatsProps {
    stats: {
        totalUsers: number
        todayUsers: number
        weekUsers: number
        monthUsers: number
        userGrowth: number
        totalRevenue: number
        todayRevenue: number
        weekRevenue: number
        monthRevenue: number
        revenueGrowth: number
        totalCourses: number
        totalPrograms: number
        memberRevenue: number
        diamondRevenue: number
        memberOrders: number
        diamondOrders: number
        conversionRate: number
        pendingOrders: number
    }
}

export default function DashboardStats({ stats }: DashboardStatsProps) {
    const [period, setPeriod] = useState<'today' | 'week' | 'month'>('month')

    const getPeriodData = () => {
        switch (period) {
            case 'today':
                return {
                    users: stats.todayUsers,
                    revenue: stats.todayRevenue,
                    label: 'วันนี้'
                }
            case 'week':
                return {
                    users: stats.weekUsers,
                    revenue: stats.weekRevenue,
                    label: '7 วัน'
                }
            case 'month':
            default:
                return {
                    users: stats.monthUsers,
                    revenue: stats.monthRevenue,
                    label: '30 วัน'
                }
        }
    }

    const periodData = getPeriodData()

    return (
        <TooltipProvider>
            <div className="space-y-6">
                {/* Time Period Filter */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <span className="text-sm text-slate-600">ช่วงเวลา:</span>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            variant={period === 'today' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPeriod('today')}
                            className={period === 'today' ? 'bg-indigo-500 hover:bg-indigo-600' : ''}
                        >
                            วันนี้
                        </Button>
                        <Button
                            variant={period === 'week' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPeriod('week')}
                            className={period === 'week' ? 'bg-indigo-500 hover:bg-indigo-600' : ''}
                        >
                            7 วัน
                        </Button>
                        <Button
                            variant={period === 'month' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setPeriod('month')}
                            className={period === 'month' ? 'bg-indigo-500 hover:bg-indigo-600' : ''}
                        >
                            30 วัน
                        </Button>
                    </div>
                </div>

                {/* Main Stats Grid */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {/* Users Card - Clickable */}
                    <Link href="/admin/users" className="group">
                        <Card className="glass-card border-0 rounded-2xl overflow-hidden h-full transition-all duration-200 hover:shadow-lg hover:scale-[1.02] cursor-pointer">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-sm font-medium text-slate-600">ผู้ใช้งาน</CardTitle>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="w-3 h-3 text-slate-400" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>จำนวนผู้ใช้ทั้งหมดในระบบ</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Users className="w-5 h-5 text-blue-600" />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-800">{stats.totalUsers}</div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">
                                        +{periodData.users} ({periodData.label})
                                    </span>
                                </div>
                                {stats.userGrowth !== 0 && (
                                    <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${stats.userGrowth > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                        {stats.userGrowth > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        {stats.userGrowth > 0 ? '+' : ''}{stats.userGrowth}% จากเดือนที่แล้ว
                                    </div>
                                )}
                                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500 group-hover:text-indigo-500 transition-colors">
                                    ดูรายละเอียด <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Revenue Card - Clickable */}
                    <Link href="/admin/orders" className="group">
                        <Card className="glass-card border-0 rounded-2xl overflow-hidden h-full transition-all duration-200 hover:shadow-lg hover:scale-[1.02] cursor-pointer">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <CardTitle className="text-sm font-medium text-slate-600">รายได้</CardTitle>
                                        <Tooltip>
                                            <TooltipTrigger>
                                                <Info className="w-3 h-3 text-slate-400" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>รายได้รวมจากคำสั่งซื้อที่ชำระแล้ว</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </div>
                                    <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <DollarSign className="w-5 h-5 text-emerald-600" />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-800">฿{stats.totalRevenue.toLocaleString()}</div>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-medium">
                                        ฿{periodData.revenue.toLocaleString()} ({periodData.label})
                                    </span>
                                </div>
                                {stats.revenueGrowth !== 0 && (
                                    <div className={`inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${stats.revenueGrowth > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                        {stats.revenueGrowth > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                        {stats.revenueGrowth > 0 ? '+' : ''}{stats.revenueGrowth}% จากเดือนที่แล้ว
                                    </div>
                                )}
                                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500 group-hover:text-indigo-500 transition-colors">
                                    ดูรายละเอียด <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Courses Card - Clickable */}
                    <Link href="/admin/courses" className="group">
                        <Card className="glass-card border-0 rounded-2xl overflow-hidden h-full transition-all duration-200 hover:shadow-lg hover:scale-[1.02] cursor-pointer">
                            <CardHeader className="pb-2">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-sm font-medium text-slate-600">คอร์สเรียน</CardTitle>
                                    <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <BookOpen className="w-5 h-5 text-violet-600" />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold text-slate-800">{stats.totalCourses}</div>
                                <p className="text-xs text-slate-500 mt-2">คอร์สทั้งหมดในระบบ</p>
                                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500 group-hover:text-indigo-500 transition-colors">
                                    จัดการคอร์ส <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-1 transition-transform" />
                                </div>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Conversion Rate Card */}
                    <Card className="glass-card border-0 rounded-2xl overflow-hidden">
                        <CardHeader className="pb-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <CardTitle className="text-sm font-medium text-slate-600">Conversion Rate</CardTitle>
                                    <Tooltip>
                                        <TooltipTrigger>
                                            <Info className="w-3 h-3 text-slate-400" />
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>อัตราผู้ใช้ที่ซื้อแพ็กเกจ (Member + Diamond)</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </div>
                                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                                    <Target className="w-5 h-5 text-indigo-600" />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-slate-800">{stats.conversionRate}%</div>
                            <p className="text-xs text-slate-500 mt-2">ผู้ใช้ที่ซื้อแพ็กเกจ</p>
                            <div className="mt-3 pt-3 border-t border-slate-100">
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-indigo-500 to-blue-500 h-2 rounded-full transition-all"
                                        style={{ width: `${Math.min(stats.conversionRate, 100)}%` }}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Revenue Breakdown */}
                <div className="grid gap-4 md:grid-cols-2">
                    {/* Revenue by Package */}
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <DollarSign className="w-5 h-5 text-emerald-500" />
                                รายได้แยกตามแพ็กเกจ
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {/* Member */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                                    <Sparkles className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-slate-700">Member</span>
                                        <span className="font-bold text-slate-800">฿{stats.memberRevenue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                        <span>{stats.memberOrders} คำสั่งซื้อ</span>
                                        <span>{stats.totalRevenue > 0 ? Math.round(stats.memberRevenue / stats.totalRevenue * 100) : 0}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                                        <div
                                            className="bg-gradient-to-r from-amber-400 to-orange-500 h-2 rounded-full"
                                            style={{ width: `${stats.totalRevenue > 0 ? (stats.memberRevenue / stats.totalRevenue * 100) : 0}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Diamond */}
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center">
                                    <Crown className="w-6 h-6 text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-medium text-slate-700">Diamond</span>
                                        <span className="font-bold text-slate-800">฿{stats.diamondRevenue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                        <span>{stats.diamondOrders} คำสั่งซื้อ</span>
                                        <span>{stats.totalRevenue > 0 ? Math.round(stats.diamondRevenue / stats.totalRevenue * 100) : 0}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2 mt-2">
                                        <div
                                            className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full"
                                            style={{ width: `${stats.totalRevenue > 0 ? (stats.diamondRevenue / stats.totalRevenue * 100) : 0}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* User Distribution */}
                    <Card className="glass-card border-0 rounded-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-base">
                                <Users className="w-5 h-5 text-blue-500" />
                                สัดส่วนผู้ใช้
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-4 rounded-xl bg-slate-50">
                                    <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center mx-auto mb-2">
                                        <Users className="w-6 h-6 text-slate-500" />
                                    </div>
                                    <p className="text-2xl font-bold text-slate-800">
                                        {stats.totalUsers - stats.memberOrders - stats.diamondOrders}
                                    </p>
                                    <p className="text-xs text-slate-500">Guest</p>
                                </div>
                                <div className="text-center p-4 rounded-xl bg-amber-50">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mx-auto mb-2">
                                        <Sparkles className="w-6 h-6 text-white" />
                                    </div>
                                    <p className="text-2xl font-bold text-amber-600">{stats.memberOrders}</p>
                                    <p className="text-xs text-slate-500">Member</p>
                                </div>
                                <div className="text-center p-4 rounded-xl bg-cyan-50">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center mx-auto mb-2">
                                        <Crown className="w-6 h-6 text-white" />
                                    </div>
                                    <p className="text-2xl font-bold text-cyan-600">{stats.diamondOrders}</p>
                                    <p className="text-xs text-slate-500">Diamond</p>
                                </div>
                                <div className="text-center p-4 rounded-xl bg-indigo-50">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-400 to-blue-500 flex items-center justify-center mx-auto mb-2">
                                        <Percent className="w-6 h-6 text-white" />
                                    </div>
                                    <p className="text-2xl font-bold text-indigo-600">{stats.conversionRate}%</p>
                                    <p className="text-xs text-slate-500">Paid Users</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </TooltipProvider>
    )
}
