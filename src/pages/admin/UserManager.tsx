import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { Trash2 } from 'lucide-react';

interface ProfileRow {
    id: string;
    username: string;
    name: string;
    role: 'admin' | 'user';
    created_at: string;
}

const UserManager = () => {
    const [users, setUsers] = useState<ProfileRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user: me } = useAuth();

    const loadData = useCallback(async () => {
        setLoading(true);
        setError('');
        const { data, error } = await supabase
            .from('profiles')
            .select('id, username, name, role, created_at')
            .order('created_at', { ascending: false });
        if (error) setError(error.message);
        else setUsers((data ?? []) as ProfileRow[]);
        setLoading(false);
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const handleDelete = async (id: string, username: string) => {
        if (id === me?.id) {
            alert('본인 계정은 이 화면에서 삭제할 수 없습니다.');
            return;
        }
        if (!confirm(`사용자 ${username}을(를) 삭제하시겠습니까? (관련 시청 기록도 함께 삭제됩니다.)`)) return;
        const { error } = await supabase.from('profiles').delete().eq('id', id);
        if (error) {
            alert(`삭제 실패: ${error.message}`);
            return;
        }
        await loadData();
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', color: '#111827' }}>회원 관리 (CMS)</h1>
                <p style={{ color: '#6b7280' }}>가입된 회원 목록을 조회하고 관리합니다.</p>
            </div>

            {error && (
                <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#4b5563' }}>이름</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#4b5563' }}>아이디</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#4b5563' }}>가입일</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: 600, color: '#4b5563' }}>권한</th>
                            <th style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: '#4b5563' }}>관리</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading && (
                            <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>로딩 중…</td></tr>
                        )}
                        {!loading && users.length === 0 && (
                            <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: '#9ca3af' }}>가입한 사용자가 없습니다.</td></tr>
                        )}
                        {users.map((user) => {
                            const isSelf = user.id === me?.id;
                            return (
                                <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>{user.name}</td>
                                    <td style={{ padding: '1rem', color: '#6b7280' }}>{user.username}</td>
                                    <td style={{ padding: '1rem', color: '#9ca3af' }}>{new Date(user.created_at).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            fontSize: '0.75rem',
                                            backgroundColor: user.role === 'admin' ? '#e0e7ff' : '#f3f4f6',
                                            color: user.role === 'admin' ? '#4f46e5' : '#374151',
                                            padding: '0.2rem 0.5rem',
                                            borderRadius: '1rem'
                                        }}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <button
                                            type="button"
                                            aria-label={`${user.username} 삭제`}
                                            onClick={() => handleDelete(user.id, user.username)}
                                            disabled={isSelf}
                                            style={{
                                                padding: '0.5rem',
                                                color: isSelf ? '#d1d5db' : '#ef4444',
                                                cursor: isSelf ? 'not-allowed' : 'pointer',
                                                backgroundColor: isSelf ? '#f9fafb' : '#fef2f2',
                                                borderRadius: '4px'
                                            }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManager;
