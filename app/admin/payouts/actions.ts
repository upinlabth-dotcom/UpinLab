'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updatePayoutStatus(
    payoutId: string,
    status: 'approved' | 'rejected',
    adminNote?: string,
    phoneVerified?: boolean
) {
    const supabase = await createClient()

    // Verify admin
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'ไม่ได้เข้าสู่ระบบ' }
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    if (!profile || !['admin', 'super_admin'].includes(profile.role)) {
        return { success: false, error: 'ไม่มีสิทธิ์ดำเนินการ' }
    }

    // Get payout info
    const { data: payout } = await supabase
        .from('instructor_payout_info')
        .select('*')
        .eq('id', payoutId)
        .single()

    if (!payout) {
        return { success: false, error: 'ไม่พบข้อมูล' }
    }

    // If approving, first deactivate all other active payout info for this user
    if (status === 'approved') {
        await supabase
            .from('instructor_payout_info')
            .update({ is_active: false })
            .eq('user_id', payout.user_id)
            .eq('is_active', true)
    }

    // Update payout info
    const { error: updateError } = await supabase
        .from('instructor_payout_info')
        .update({
            status,
            is_active: status === 'approved',
            admin_note: adminNote || null,
            phone_verified: phoneVerified || false,
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString()
        })
        .eq('id', payoutId)

    if (updateError) {
        console.error('Error updating payout:', updateError)
        return { success: false, error: 'เกิดข้อผิดพลาดในการอัพเดท' }
    }

    // Create notification for instructor
    await supabase.from('notifications').insert({
        user_id: payout.user_id,
        type: 'system',
        title: status === 'approved'
            ? 'บัญชีรับเงินได้รับการอนุมัติแล้ว'
            : 'บัญชีรับเงินไม่ผ่านการอนุมัติ',
        message: status === 'approved'
            ? 'ข้อมูลบัญชีรับเงินของคุณได้รับการยืนยันแล้ว คุณสามารถรับรายได้จากการขายคอร์สได้แล้ว!'
            : adminNote || 'ข้อมูลบัญชีรับเงินไม่ผ่านการตรวจสอบ กรุณาตรวจสอบและส่งข้อมูลใหม่อีกครั้ง',
        data: { status, payout_id: payoutId, admin_note: adminNote }
    })

    revalidatePath('/admin/payouts')
    return { success: true }
}
