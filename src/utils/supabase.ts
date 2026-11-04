import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import type { Database } from '../types/database';

export const SUPABASE_URL = (
  import.meta.env.VITE_SUPABASE_URL || ''
).trim();

// Support both standard VITE_SUPABASE_PUBLISHABLE_KEY and legacy VITE_SUPABASE_ANON_KEY
export const SUPABASE_ANON_KEY = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  ''
).trim();

export const isSupabaseConfigured = Boolean(
  SUPABASE_URL &&
  SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes('your-project-id') &&
  !SUPABASE_ANON_KEY.includes('your-supabase-publishable')
);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export interface AdminAuthState {
  isConfigured: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: User | null;
  email: string | null;
  error?: string;
}

/**
 * Verifies authenticated state against Supabase Auth AND the server-side public.admin_users table.
 * Uses supabase.auth.getUser() to verify the identity token with the auth server.
 * Never relies on unverified client-side metadata or localStorage.
 */
export async function getAdminAuthState(): Promise<AdminAuthState> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      isConfigured: false,
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      email: null,
      error: 'Supabase credentials are not configured.',
    };
  }

  try {
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return {
        isConfigured: true,
        isAuthenticated: false,
        isAdmin: false,
        user: null,
        email: null,
      };
    }

    // Verify whether this authenticated user exists in the admin_users table
    const { data: adminRecord, error: adminCheckError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (adminCheckError) {
      return {
        isConfigured: true,
        isAuthenticated: true,
        isAdmin: false,
        user,
        email: user.email || null,
        error: 'Error checking administrator authorization.',
      };
    }

    const isAdmin = Boolean(adminRecord?.user_id);

    return {
      isConfigured: true,
      isAuthenticated: true,
      isAdmin,
      user,
      email: user.email || null,
      error: !isAdmin ? 'Your account does not possess administrator privileges.' : undefined,
    };
  } catch (err: any) {
    return {
      isConfigured: true,
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      email: null,
      error: err.message || 'Authentication check failed.',
    };
  }
}

/**
 * Sign in admin using Supabase Auth, followed by verifying their record in admin_users.
 * Strictly no mock fallback, no hardcoded passwords, and no public user self-elevation.
 */
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment.',
    };
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (!data?.user) {
      return { success: false, error: 'Authentication failed. No user record returned.' };
    }

    // Check if user is an approved administrator in public.admin_users
    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (adminError || !adminRecord) {
      // Sign out immediately so unauthorized users cannot hold a session
      await supabase.auth.signOut();
      return {
        success: false,
        error: 'Access denied: This user account is not registered in the admin_users table.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'An unexpected error occurred during authentication.',
    };
  }
}

/**
 * Sign out admin session completely
 */
export async function logoutAdmin(): Promise<void> {
  if (supabase) {
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
  }
}

/**
 * Request password recovery email via Supabase Auth
 */
export async function resetAdminPassword(
  email: string
): Promise<{ success: boolean; message: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      success: false,
      message: 'Supabase is not configured. Password recovery is unavailable.',
    };
  }

  try {
    const redirectTo = typeof window !== 'undefined'
      ? `${window.location.origin}/admin/login`
      : undefined;

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });

    if (error) {
      return { success: false, message: error.message };
    }

    return {
      success: true,
      message: 'Password reset link sent to your registered email address.',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Failed to dispatch password recovery email.',
    };
  }
}

/**
 * Uploads a product or collection image to the Supabase Storage bucket 'product-images'
 */
export async function uploadStorageImage(
  file: File,
  folder: 'products' | 'collections' | 'components' = 'products'
): Promise<{ success: boolean; publicUrl?: string; storagePath?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      success: false,
      error: 'Supabase is not configured. Image uploads require an active Supabase storage bucket.',
    };
  }

  // Validate file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
  if (!allowedTypes.includes(file.type)) {
    return {
      success: false,
      error: `Unsupported file type "${file.type}". Allowed formats: JPEG, PNG, WebP, AVIF.`,
    };
  }

  // Validate file size (max 5MB)
  const MAX_SIZE = 5 * 1024 * 1024;
  if (file.size > MAX_SIZE) {
    return {
      success: false,
      error: `File size exceeds 5MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB). Please upload an optimized image.`,
    };
  }

  try {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${cleanFileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(storagePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(storagePath);

    return {
      success: true,
      publicUrl: data.publicUrl,
      storagePath,
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Image upload failed.',
    };
  }
}

/**
 * Deletes an image from Supabase Storage
 */
export async function deleteStorageImage(storagePath: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || !storagePath) return false;
  try {
    const { error } = await supabase.storage
      .from('product-images')
      .remove([storagePath]);
    return !error;
  } catch {
    return false;
  }
}
