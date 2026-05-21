import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail } from 'lucide-react';
import '../styles/variables.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const { login, signInWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!email || !password) {
            setError('이메일과 비밀번호를 모두 입력해주세요.');
            return;
        }

        setBusy(true);
        const result = await login(email, password);
        setBusy(false);
        if (result.success) {
            navigate('/');
        } else {
            setError(result.message || '로그인 실패');
        }
    };

    const handleGoogle = async () => {
        setError('');
        setBusy(true);
        const result = await signInWithGoogle();
        if (!result.success) {
            setBusy(false);
            setError(result.message || 'Google 로그인 실패');
        }
    };

    return (
        <div className="section" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="container" style={{ maxWidth: '400px', width: '100%' }}>
                <div style={{
                    backgroundColor: 'white',
                    padding: '2rem',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-lg)'
                }}>
                    <h1 style={{ textAlign: 'center', marginBottom: '2rem' }}>로그인</h1>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {error && (
                            <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', textAlign: 'center' }}>
                                {error}
                            </div>
                        )}

                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} />
                            <input
                                type="email"
                                placeholder="이메일"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                style={{
                                    width: '100%',
                                    padding: '1rem 1rem 1rem 3rem',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid #e5e7eb',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>

                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} />
                            <input
                                type="password"
                                placeholder="비밀번호"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                style={{
                                    width: '100%',
                                    padding: '1rem 1rem 1rem 3rem',
                                    borderRadius: 'var(--radius-sm)',
                                    border: '1px solid #e5e7eb',
                                    fontSize: '1rem'
                                }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={busy}
                            style={{
                                backgroundColor: 'var(--color-primary)',
                                color: 'white',
                                padding: '1rem',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '1rem',
                                fontWeight: 600,
                                marginTop: '1rem',
                                opacity: busy ? 0.6 : 1,
                            }}
                        >
                            {busy ? '로그인 중…' : '로그인'}
                        </button>
                    </form>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1.5rem 0', color: 'var(--color-text-light)' }}>
                        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #e5e7eb' }} />
                        <span style={{ fontSize: '0.85rem' }}>또는</span>
                        <hr style={{ flex: 1, border: 'none', borderTop: '1px solid #e5e7eb' }} />
                    </div>

                    <button
                        type="button"
                        onClick={handleGoogle}
                        disabled={busy}
                        style={{
                            width: '100%',
                            backgroundColor: 'white',
                            color: '#374151',
                            padding: '0.85rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid #d1d5db',
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            opacity: busy ? 0.6 : 1,
                        }}
                    >
                        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                            <path d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.71v2.25h2.92c1.71-1.58 2.68-3.9 2.68-6.6z" fill="#4285F4"/>
                            <path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.25c-.81.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z" fill="#34A853"/>
                            <path d="M3.97 10.72A5.41 5.41 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33z" fill="#FBBC05"/>
                            <path d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 0 0 9 0 9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" fill="#EA4335"/>
                        </svg>
                        Google로 계속하기
                    </button>

                    <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--color-text-light)' }}>
                        계정이 없으신가요? <Link to="/signup" style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>회원가입</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
