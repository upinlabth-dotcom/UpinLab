'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Bell, Gift, Coins, Megaphone, Users, Star, Check, CheckCheck, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDistanceToNow, format } from 'date-fns'
import { th } from 'date-fns/locale'

interface Notification {
    id: string
    type: string
    title: string
    message: string
    data: Record<string, any>
    is_read: boolean
    created_at: string
}

interface NotificationsListProps {
    notifications: Notification[]
}

const notificationIcons: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
    reward: { icon: Gift, color: 'text-rose-500', bg: 'bg-gradient-to-br from-rose-500 to-pink-500' },
    coins: { icon: Coins, color: 'text-amber-500', bg: 'bg-gradient-to-br from-amber-500 to-orange-500' },
    announcement: { icon: Megaphone, color: 'text-violet-500', bg: 'bg-gradient-to-br from-violet-500 to-purple-500' },
    referral: { icon: Users, color: 'text-cyan-500', bg: 'bg-gradient-to-br from-cyan-500 to-blue-500' },
    system: { icon: Star, color: 'text-emerald-500', bg: 'bg-gradient-to-br from-emerald-500 to-teal-500' },
}

export function NotificationsList({ notifications: initialNotifications }: NotificationsListProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [notifications, setNotifications] = useState(initialNotifications)

    const getNotificationConfig = (type: string) => {
        return notificationIcons[type] || notificationIcons.system
    }

    const markAsRead = async (notificationId: string) => {
        try {
            await fetch(`/api/notifications/${notificationId}/read`, {
                method: 'POST',
            })
            setNotifications(prev =>
                prev.map(n => n.id === notificationId ? { ...n, is_read: true } : n)
            )
        } catch (error) {
            console.error('Error marking notification as read:', error)
        }
    }

    const markAllAsRead = async () => {
        startTransition(async () => {
            try {
                await fetch('/api/notifications/mark-all-read', {
                    method: 'POST',
                })
                setNotifications(prev => prev.map(n => ({ ...n, is_read: true })))
                router.refresh()
            } catch (error) {
                console.error('Error marking all as read:', error)
            }
        })
    }

    const unreadCount = notifications.filter(n => !n.is_read).length

    if (notifications.length === 0) {
        return (
            <div className="py-16 text-center">
                <Bell className="w-16 h-16 mx-auto text-slate-200 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">ไม่มีการแจ้งเตือน</h3>
                <p className="text-slate-400">เมื่อมีการแจ้งเตือนใหม่ จะแสดงที่นี่</p>
            </div>
        )
    }

    return (
        <div>
            {/* Mark All as Read Button */}
            {unreadCount > 0 && (
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                        {unreadCount} รายการยังไม่ได้อ่าน
                    </span>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={markAllAsRead}
                        disabled={isPending}
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                    >
                        <CheckCheck className="w-4 h-4 mr-2" />
                        อ่านทั้งหมด
                    </Button>
                </div>
            )}

            {/* Notifications List */}
            <div className="divide-y divide-slate-100">
                {notifications.map((notification) => {
                    const config = getNotificationConfig(notification.type)
                    const Icon = config.icon
                    return (
                        <div
                            key={notification.id}
                            className={cn(
                                'flex items-start gap-4 p-4 transition-colors',
                                !notification.is_read ? 'bg-rose-50/30' : 'hover:bg-slate-50'
                            )}
                        >
                            {/* Icon */}
                            <div className={cn(
                                'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
                                config.bg
                            )}>
                                <Icon className="w-6 h-6 text-white" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                    <h4 className={cn(
                                        'text-sm',
                                        !notification.is_read ? 'font-bold text-slate-800' : 'font-medium text-slate-700'
                                    )}>
                                        {notification.title}
                                    </h4>
                                    {!notification.is_read && (
                                        <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0 mt-1.5" />
                                    )}
                                </div>
                                <p className="text-sm text-slate-500 mb-2">
                                    {notification.message}
                                </p>

                                {/* Coin Amount */}
                                {notification.data?.amount && (
                                    <div className="flex items-center gap-1 mb-2">
                                        <Coins className="w-4 h-4 text-amber-500" />
                                        <span className={cn(
                                            'text-sm font-bold',
                                            notification.data.amount > 0 ? 'text-emerald-600' : 'text-red-600'
                                        )}>
                                            {notification.data.amount > 0 ? '+' : ''}{notification.data.amount.toLocaleString()} Coins
                                        </span>
                                        {notification.data.new_balance !== undefined && (
                                            <span className="text-xs text-slate-400 ml-2">
                                                (คงเหลือ: {notification.data.new_balance.toLocaleString()})
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Admin Info */}
                                {notification.data?.admin_name && (
                                    <p className="text-xs text-slate-400 mb-2">
                                        โดย: {notification.data.admin_name}
                                    </p>
                                )}

                                {/* Timestamp */}
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-slate-400">
                                        {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true, locale: th })}
                                        <span className="mx-1">•</span>
                                        {format(new Date(notification.created_at), 'dd MMM yyyy HH:mm', { locale: th })}
                                    </p>

                                    {/* Mark as Read Button */}
                                    {!notification.is_read && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => markAsRead(notification.id)}
                                            className="text-slate-500 hover:text-slate-700 h-7 text-xs"
                                        >
                                            <Check className="w-3 h-3 mr-1" />
                                            อ่านแล้ว
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
