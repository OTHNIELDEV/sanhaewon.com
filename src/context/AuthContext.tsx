import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

export interface User {
    id: string;
    email: string;
    username: string;
    name: string;
    role: 'admin' | 'user';
    createdAt: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    signup: (
        email: string,
        password: string,
        name: string
    ) => Promise<{ success: boolean; message?: string }>;
    signInWithGoogle: () => Promise<{ success: boolean; message?: string }>;
    logout: () => Promise<void>;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function loadProfile(session: Session | null): Promise<User | null> {
    if (!isSupabaseConfigured) return null;
    if (!session?.user) return null;
    const { data, error } = await supabase
        .from('profiles')
        .select('id, username, name, role, created_at')
        .eq('id', session.user.id)
        .maybeSingle();
    if (error || !data) return null;
    const row = data as {
        id: string;
        username: string;
        name: string;
        role: 'admin' | 'user';
        created_at: string;
    };
    return {
        id: row.id,
        email: session.user.email ?? '',
        username: row.username,
        name: row.name,
        role: row.role,
        createdAt: row.created_at,
    };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        if (!isSupabaseConfigured) {
            setLoading(false);
            return () => {
                mounted = false;
            };
        }

        supabase.auth.getSession().then(({ data: { session } }) => {
            if (!mounted) return;
            loadProfile(session).then((u) => {
                if (mounted) {
                    setUser(u);
                    setLoading(false);
                }
            });
        });

        const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
            loadProfile(session).then((u) => {
                if (mounted) setUser(u);
            });
        });

        return () => {
            mounted = false;
            sub.subscription.unsubscribe();
        };
    }, []);

    const login = async (email: string, password: string) => {
        if (!isSupabaseConfigured) {
            return { success: false, message: 'Supabase 환경변수가 설정되지 않았습니다.' };
        }
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { success: false, message: error.message };
        return { success: true };
    };

    const signup = async (email: string, password: string, name: string) => {
        if (!isSupabaseConfigured) {
            return { success: false, message: 'Supabase 환경변수가 설정되지 않았습니다.' };
        }
        const username = email.split('@')[0];
        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: { data: { name, username } },
        });
        if (error) return { success: false, message: error.message };
        return { success: true };
    };

    const signInWithGoogle = async () => {
        if (!isSupabaseConfigured) {
            return { success: false, message: 'Supabase 환경변수가 설정되지 않았습니다.' };
        }
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: `${window.location.origin}/` },
        });
        if (error) return { success: false, message: error.message };
        return { success: true };
    };

    const logout = async () => {
        if (isSupabaseConfigured) {
            await supabase.auth.signOut();
        }
        setUser(null);
    };

    const value = useMemo<AuthContextType>(
        () => ({
            user,
            loading,
            login,
            signup,
            signInWithGoogle,
            logout,
            isAdmin: user?.role === 'admin',
        }),
        [user, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
