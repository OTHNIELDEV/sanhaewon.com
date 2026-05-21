import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn, LogOut, LayoutDashboard, User, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import '../styles/variables.css';

const Navigation = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();
    const { user, logout, isAdmin } = useAuth();

    const links = [
        { name: '교회소개', path: '/introduction' },
        { name: '이갈렙주임목사', path: '/pastor-archive' },
        { name: '갈렙3927', path: '/library-2' },
        { name: '갈렙FLIX', path: '/caleb-flix' },
        { name: '갈렙AI', path: '/caleb-ai' },
        { name: 'BARAK아카데미', path: 'https://barak.ac' },
        { name: '제이합TV', path: '/ministry' },
        { name: '후원·문의', path: '/support-contact' },
    ];

    return (
        <nav style={{
            position: 'sticky',
            top: 0,
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--color-bg-alt)',
            zIndex: 1000,
            padding: '1rem 0'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontFamily: 'var(--font-heading)', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                    산해원교회
                </Link>

                {/* Desktop Menu */}
                <div className="desktop-menu" style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                    <ul style={{ display: 'flex', gap: '1.5rem', margin: 0, padding: 0, alignItems: 'center', listStyle: 'none' }}>
                        {links.map((link) => {
                            const isExternal = link.path.startsWith('http');
                            const commonStyles = {
                                color: location.pathname === link.path ? 'var(--color-primary)' : 'var(--color-text-light)',
                                fontWeight: location.pathname === link.path ? 600 : 400,
                                fontSize: '0.95rem'
                            };

                            return (
                                <li key={link.path}>
                                    {isExternal ? (
                                        <a href={link.path} target="_blank" rel="noopener noreferrer" style={commonStyles}>
                                            {link.name}
                                        </a>
                                    ) : (
                                        <Link to={link.path} style={commonStyles}>
                                            {link.name}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>

                    {/* Auth Buttons Desktop */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: '1px solid #eee', paddingLeft: '1rem' }}>
                        {user ? (
                            <>
                                {isAdmin && (
                                    <Link to="/admin" title="관리자 페이지" style={{
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        width: '36px', height: '36px', borderRadius: '50%',
                                        backgroundColor: '#f0f4f8', color: 'var(--color-primary)',
                                        transition: 'all 0.2s'
                                    }}>
                                        <Settings size={20} />
                                    </Link>
                                )}
                                <Link to="/mypage" title="마이페이지" style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    width: '36px', height: '36px', borderRadius: '50%',
                                    backgroundColor: '#f7fafc', color: '#4a5568',
                                    transition: 'all 0.2s'
                                }}>
                                    <User size={20} />
                                </Link>
                                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', marginLeft: '0.5rem' }}>{user.name}님</span>
                                <button
                                    onClick={logout}
                                    style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.9rem', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                                >
                                    <LogOut size={16} /> 로그아웃
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.9rem', color: 'var(--color-text)' }}>
                                    <LogIn size={16} /> 로그인
                                </Link>
                                <Link to="/signup" style={{
                                    padding: '0.4rem 0.8rem',
                                    backgroundColor: 'var(--color-primary)',
                                    color: 'white',
                                    borderRadius: 'var(--radius-sm)',
                                    fontSize: '0.9rem'
                                }}>
                                    회원가입
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    className="mobile-toggle"
                    onClick={() => setIsOpen(!isOpen)}
                    style={{ display: 'none' }} // Hidden by default, shown via CSS media query
                >
                    {isOpen ? <X color="var(--color-primary)" /> : <Menu color="var(--color-primary)" />}
                </button>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    right: 0,
                    backgroundColor: 'var(--color-bg)',
                    padding: '1rem',
                    borderBottom: '1px solid var(--color-accent)',
                    maxHeight: '80vh',
                    overflowY: 'auto'
                }}>
                    <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Auth Mobile */}
                        <li style={{ borderBottom: '1px solid #eee', paddingBottom: '1rem', marginBottom: '0.5rem' }}>
                            {user ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                                    <div style={{ fontWeight: 'bold' }}>{user.name}님 환영합니다</div>
                                    {isAdmin && (
                                        <Link to="/admin" onClick={() => setIsOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
                                            <LayoutDashboard size={18} /> 관리자 대시보드
                                        </Link>
                                    )}
                                    <button onClick={() => { logout(); setIsOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#666' }}>
                                        <LogOut size={18} /> 로그아웃
                                    </button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <Link to="/login" onClick={() => setIsOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '4px' }}>
                                        로그인
                                    </Link>
                                    <Link to="/signup" onClick={() => setIsOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '0.5rem', backgroundColor: 'var(--color-primary)', color: 'white', borderRadius: '4px' }}>
                                        회원가입
                                    </Link>
                                </div>
                            )}
                        </li>

                        {links.map((link) => {
                            const isExternal = link.path.startsWith('http');
                            const commonStyles = {
                                display: 'block',
                                padding: '0.5rem',
                                color: location.pathname === link.path ? 'var(--color-primary)' : 'var(--color-text)',
                            };

                            return (
                                <li key={link.path}>
                                    {isExternal ? (
                                        <a
                                            href={link.path}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            onClick={() => setIsOpen(false)}
                                            style={commonStyles}
                                        >
                                            {link.name}
                                        </a>
                                    ) : (
                                        <Link
                                            to={link.path}
                                            onClick={() => setIsOpen(false)}
                                            style={commonStyles}
                                        >
                                            {link.name}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}

            <style>{`
        @media (max-width: 1100px) {
          .desktop-menu { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
        </nav>
    );
};

export default Navigation;
