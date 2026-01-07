-- =============================================
-- Instructor Earnings & Payouts System
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Instructor Earnings Table (Track balance)
CREATE TABLE IF NOT EXISTS instructor_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    balance DECIMAL(10,2) DEFAULT 0,
    total_earned DECIMAL(10,2) DEFAULT 0,
    total_paid_out DECIMAL(10,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- 2. Instructor Payouts Table (Payout history)
CREATE TABLE IF NOT EXISTS instructor_payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payout_info_id UUID REFERENCES instructor_payout_info(id),
    bank_name TEXT,
    account_number TEXT,
    account_name TEXT,
    status TEXT DEFAULT 'completed',
    admin_note TEXT,
    processed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable RLS
ALTER TABLE instructor_earnings ENABLE ROW LEVEL SECURITY;
ALTER TABLE instructor_payouts ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies for instructor_earnings
CREATE POLICY "Users can view own earnings" ON instructor_earnings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all earnings" ON instructor_earnings
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
    );

CREATE POLICY "Admin can update earnings" ON instructor_earnings
    FOR UPDATE USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
    );

CREATE POLICY "Admin can insert earnings" ON instructor_earnings
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
    );

-- 5. RLS Policies for instructor_payouts
CREATE POLICY "Users can view own payouts" ON instructor_payouts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Admin can view all payouts" ON instructor_payouts
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
    );

CREATE POLICY "Admin can insert payouts" ON instructor_payouts
    FOR INSERT WITH CHECK (
        EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin'))
    );

-- 6. Function to record a payout (deduct from balance)
CREATE OR REPLACE FUNCTION record_instructor_payout(
    p_user_id UUID,
    p_amount DECIMAL,
    p_bank_name TEXT,
    p_account_number TEXT,
    p_account_name TEXT,
    p_admin_note TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_current_balance DECIMAL;
    v_payout_id UUID;
    v_admin_id UUID;
BEGIN
    v_admin_id := auth.uid();

    -- Get current balance
    SELECT balance INTO v_current_balance
    FROM instructor_earnings
    WHERE user_id = p_user_id;

    -- If no record exists, create one with 0 balance
    IF v_current_balance IS NULL THEN
        INSERT INTO instructor_earnings (user_id, balance, total_earned, total_paid_out)
        VALUES (p_user_id, 0, 0, 0);
        v_current_balance := 0;
    END IF;

    -- Check if enough balance
    IF v_current_balance < p_amount THEN
        RETURN json_build_object('success', false, 'error', 'ยอดเงินไม่เพียงพอ');
    END IF;

    -- Insert payout record
    INSERT INTO instructor_payouts (user_id, amount, bank_name, account_number, account_name, admin_note, processed_by)
    VALUES (p_user_id, p_amount, p_bank_name, p_account_number, p_account_name, p_admin_note, v_admin_id)
    RETURNING id INTO v_payout_id;

    -- Update balance
    UPDATE instructor_earnings
    SET balance = balance - p_amount,
        total_paid_out = total_paid_out + p_amount,
        updated_at = NOW()
    WHERE user_id = p_user_id;

    RETURN json_build_object('success', true, 'payout_id', v_payout_id);
END;
$$;

-- 7. Function to add earnings (when course is sold)
CREATE OR REPLACE FUNCTION add_instructor_earnings(
    p_user_id UUID,
    p_amount DECIMAL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO instructor_earnings (user_id, balance, total_earned, total_paid_out)
    VALUES (p_user_id, p_amount, p_amount, 0)
    ON CONFLICT (user_id) DO UPDATE
    SET balance = instructor_earnings.balance + p_amount,
        total_earned = instructor_earnings.total_earned + p_amount,
        updated_at = NOW();
END;
$$;

-- 8. Reload schema cache
NOTIFY pgrst, 'reload schema';

-- Done!
SELECT 'Instructor Payouts System created successfully!' as message;
