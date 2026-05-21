import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, History, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const MyPageLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) {
        // Simple client-side redirect protection
        setTimeout(() => navigate('/login'), 0);
        return null;
    }

    const navItems = [
        { path: '/mypage', label: '대시보드', icon: LayoutDashboard, end: true },
        { path: '/mypage/history', label: '시청 기록', icon: History, end: false },
        // { path: '/mypage/settings', label: '설정', icon: Settings, end: false },
    ];

    return (
        <div className="section container" style={{ minHeight: '80vh', display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
            {/* Sidebar */}
            <aside style={{
                width: '250px',
                flexShrink: 0,
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                border: '1px solid #eee'
            }}>
                <div style={{ paddingBottom: '1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #eee' }}>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.2rem' }}>{user.name} 님</div>
                    <div style={{ fontSize: '0.85rem', color: '#888' }}>{user.username}</div>
                </div>

                <nav>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {navItems.map(item => (
                            <li key={item.path}>
                                <NavLink
                                    to={item.path}
                                    end={item.end}
                                    style={({ isActive }) => ({
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.75rem',
                                        padding: '0.75rem 1rem',
                                        borderRadius: '6px',
                                        color: isActive ? 'var(--color-primary)' : '#4a5568',
                                        backgroundColor: isActive ? 'var(--color-bg-alt)' : 'transparent',
                                        fontWeight: isActive ? 600 : 400
                                    })}
                                >
                                    <item.icon size={18} />
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                    <button
                        onClick={logout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1rem',
                            color: '#e53e3e',
                            width: '100%',
                            textAlign: 'left'
                        }}
                    >
                        <LogOut size={18} />
                        로그아웃
                    </button>
                </div>
            </aside>

            {/* Content Area */}
            <main style={{ flex: 1, backgroundColor: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', border: '1px solid #eee', minHeight: '500px' }}>
                <Outlet />
            </main>
        </div>
    );
};

export default MyPageLayout;
