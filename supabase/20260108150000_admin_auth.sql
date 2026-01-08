-- ==============================================================================
-- Migration: Admin Authentication System
-- Description: Complete admin auth system with first-time setup and role management
-- Replaces: 20260107140000_admin_roles.sql
-- ==============================================================================

-- Drop old admin_roles table if exists (clean slate)
DROP TABLE IF EXISTS public.admin_roles CASCADE;

-- ==============================================================================
-- 1. ADMIN USERS TABLE
-- Stores admin users with their roles and permissions
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('super_admin', 'admin', 'editor')),
    is_active BOOLEAN DEFAULT true,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);

-- ==============================================================================
-- 2. ROW LEVEL SECURITY
-- ==============================================================================
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Admins can read admin_users table
CREATE POLICY "Admins can read admin_users" ON public.admin_users
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid() AND is_active = true)
        OR auth.jwt() ->> 'role' = 'service_role'
    );

-- Only super_admins can insert/update/delete
CREATE POLICY "Super admins can manage admin_users" ON public.admin_users
    FOR ALL USING (
        EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid() AND role = 'super_admin' AND is_active = true)
        OR auth.jwt() ->> 'role' = 'service_role'
    );

-- ==============================================================================
-- 3. HELPER FUNCTIONS
-- ==============================================================================

-- Check if current user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users 
        WHERE user_id = auth.uid() AND is_active = true
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check if any admin exists (for first-time setup)
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (SELECT 1 FROM public.admin_users WHERE is_active = true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get current admin role
CREATE OR REPLACE FUNCTION public.get_admin_role()
RETURNS TEXT AS $$
DECLARE
    admin_role TEXT;
BEGIN
    SELECT role INTO admin_role 
    FROM public.admin_users 
    WHERE user_id = auth.uid() AND is_active = true;
    RETURN admin_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Claim first admin (one-time setup)
CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS JSON AS $$
DECLARE
    admin_count INTEGER;
    current_email TEXT;
    result JSON;
BEGIN
    -- Check if any admin already exists
    SELECT count(*) INTO admin_count FROM public.admin_users WHERE is_active = true;
    
    IF admin_count > 0 THEN
        RETURN json_build_object('success', false, 'error', 'Admin already exists');
    END IF;
    
    -- Get current user's email
    SELECT email INTO current_email FROM auth.users WHERE id = auth.uid();
    
    IF current_email IS NULL THEN
        RETURN json_build_object('success', false, 'error', 'User not authenticated');
    END IF;
    
    -- Insert as super_admin
    INSERT INTO public.admin_users (user_id, email, role)
    VALUES (auth.uid(), current_email, 'super_admin');
    
    RETURN json_build_object('success', true, 'role', 'super_admin');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update last login timestamp
CREATE OR REPLACE FUNCTION public.update_admin_last_login()
RETURNS void AS $$
BEGIN
    UPDATE public.admin_users 
    SET last_login = timezone('utc'::text, now()),
        updated_at = timezone('utc'::text, now())
    WHERE user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 4. GRANTS
-- ==============================================================================
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_exists() TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_admin_last_login() TO authenticated;

-- ==============================================================================
-- 5. UPDATE RLS POLICIES FOR OTHER TABLES TO USE is_admin()
-- ==============================================================================

-- Products: Update policies to use is_admin()
DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
DROP POLICY IF EXISTS "Admins can update products" ON public.products;
DROP POLICY IF EXISTS "Admins can delete products" ON public.products;

CREATE POLICY "Admins can insert products" ON public.products 
    FOR INSERT WITH CHECK (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Admins can update products" ON public.products 
    FOR UPDATE USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Admins can delete products" ON public.products 
    FOR DELETE USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

-- Categories: Update policies
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;

CREATE POLICY "Admins can manage categories" ON public.categories 
    FOR ALL USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

-- Orders: Update policies
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;

CREATE POLICY "Admins can view all orders" ON public.orders 
    FOR SELECT USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Admins can update orders" ON public.orders 
    FOR UPDATE USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');

-- Order Items: Update policies
DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;

CREATE POLICY "Admins can view all order items" ON public.order_items 
    FOR SELECT USING (public.is_admin() OR auth.jwt() ->> 'role' = 'service_role');
