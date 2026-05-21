import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Users, Video, LayoutDashboard, LogOut, BookOpen } from 'lucide-react';
import '../../styles/variables.css';

const AdminLayout = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Route Protection
    if (!user || !isAdmin) {
        // Simple redirect if not admin
        // Ideally should be checked before rendering, but this works for client-side
        setTimeout(() => navigate('/login'), 0);
        return null;
    }

    const navItems = [
        { path: '/admin', label: '대시보드', icon: LayoutDashboard },
        { path: '/admin/sermons', label: '설교 관리', icon: Video },
        { path: '/admin/library', label: '도서관 관리', icon: BookOpen },
        { path: '/admin/users', label: '회원 관리', icon: Users },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
            {/* Sidebar */}
            <aside style={{
                width: '250px',
                backgroundColor: 'var(--color-primary)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ padding: '2rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                    <h2 style={{ fontSize: '1.2rem', color: 'white', marginBottom: '0.5rem' }}>관리자 시스템</h2>
                    <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>{user.name}님 환영합니다</p>
                </div>

                <nav style={{ flex: 1, padding: '1.5rem 0' }}>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {navItems.map(item => {
                            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                            return (
                                <li key={item.path}>
                                    <Link to={item.path} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        padding: '0.75rem 1.5rem',
                                        color: isActive ? 'var(--color-secondary)' : 'rgba(255,255,255,0.8)',
                                        backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                                        textDecoration: 'none',
                                        fontWeight: isActive ? '600' : '400',
                                        transition: 'all 0.2s'
                                    }}>
                                        <item.icon size={18} />
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <button
                        onClick={() => { logout(); navigate('/login'); }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            color: '#eca5a5',
                            opacity: 0.9,
                            cursor: 'pointer',
                            fontSize: '0.9rem'
                        }}
                    >
                        <LogOut size={16} /> 로그아웃
                    </button>
                    <Link to="/" style={{ display: 'block', marginTop: '1rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'underline' }}>
                        홈페이지로 돌아가기
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
