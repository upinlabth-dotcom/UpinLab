import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const supabase = await createClient()

        // Check if user is admin
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const { data: profile } = await supabase
            .from('profiles')
            .select('role, full_name')
            .eq('id', user.id)
            .single()

        if (profile?.role !== 'admin' && profile?.role !== 'super_admin') {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
        }

        const body = await request.json()
        const { userId, amount, message, adminId } = body

        if (!userId || !amount) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Get target user info
        const { data: targetUser } = await supabase
            .from('profiles')
            .select('full_name, email')
            .eq('id', userId)
            .single()

        // Start transaction
        // 1. Get or create wallet
        let { data: wallet } = await supabase
            .from('wallets')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (!wallet) {
            // Create wallet if not exists
            const { data: newWallet, error: walletError } = await supabase
                .from('wallets')
                .insert({ user_id: userId, balance: 0 })
                .select()
                .single()

            if (walletError) {
                console.error('Error creating wallet:', walletError)
                return NextResponse.json({ error: 'Failed to create wallet' }, { status: 500 })
            }
            wallet = newWallet
        }

        // 2. Check if deducting more than balance
        if (amount < 0 && wallet.balance + amount < 0) {
            return NextResponse.json({
                error: `ยอด Coins ไม่เพียงพอ (คงเหลือ: ${wallet.balance})`
            }, { status: 400 })
        }

        // 3. Update wallet balance
        const { error: updateError } = await supabase
            .from('wallets')
            .update({
                balance: wallet.balance + amount,
                updated_at: new Date().toISOString()
            })
            .eq('user_id', userId)

        if (updateError) {
            console.error('Error updating wallet:', updateError)
            return NextResponse.json({ error: 'Failed to update wallet' }, { status: 500 })
        }

        // 4. Create coin transaction record
        const transactionType = amount > 0 ? 'admin_grant' : 'admin_deduct'
        const { error: transactionError } = await supabase
            .from('coin_transactions')
            .insert({
                user_id: userId,
                amount: amount,
                type: transactionType,
                description: message,
                admin_id: adminId,
            })

        if (transactionError) {
            console.error('Error creating transaction:', transactionError)
            // Don't fail the request, wallet was already updated
        }

        // 5. Create notification for the user
        const notificationTitle = amount > 0
            ? `ได้รับ ${Math.abs(amount).toLocaleString()} Coins!`
            : `Coins ถูกหัก ${Math.abs(amount).toLocaleString()}`

        const { error: notificationError } = await supabase
            .from('notifications')
            .insert({
                user_id: userId,
                type: 'reward',
                title: notificationTitle,
                message: message,
                data: {
                    amount: amount,
                    admin_id: adminId,
                    admin_name: profile?.full_name || 'Admin',
                    new_balance: wallet.balance + amount,
                },
            })

        if (notificationError) {
            console.error('Error creating notification:', notificationError)
            // Don't fail the request
        }

        return NextResponse.json({
            success: true,
            newBalance: wallet.balance + amount,
            message: amount > 0
                ? `ส่ง ${amount.toLocaleString()} Coins ให้ ${targetUser?.full_name || targetUser?.email} เรียบร้อย`
                : `หัก ${Math.abs(amount).toLocaleString()} Coins จาก ${targetUser?.full_name || targetUser?.email} เรียบร้อย`,
        })

    } catch (error) {
        console.error('Rewards API error:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
