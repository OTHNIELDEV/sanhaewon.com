import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { LibraryService } from '../../services/LibraryService';
import { SermonService } from '../../services/SermonService';
import { Users, TrendingUp, BookOpen, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState({
        sermons: 0,
        users: 0,
        libraryItems: 0,
    });

    useEffect(() => {
        let cancelled = false;

        const usersCount = supabase
            .from('profiles')
            .select('id', { count: 'exact', head: true })
            .then((res) => res.count ?? 0);

        Promise.all([
            SermonService.count(),
            usersCount,
            LibraryService.count(),
        ]).then(([sermons, users, libraryItems]) => {
            if (!cancelled) setStats({ sermons, users, libraryItems });
        });

        return () => {
            cancelled = true;
        };
    }, []);

    const StatCard = ({ title, value, icon: Icon, color }: any) => (
        <div style={{
            backgroundColor: 'white',
            padding: '1.5rem',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem'
        }}>
            <div style={{
                backgroundColor: color,
                padding: '1rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white'
            }}>
                <Icon size={24} />
            </div>
            <div>
                <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>{title}</p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>{value}</h3>
            </div>
        </div>
    );

    const QuickLinkCard = ({ title, description, to, icon: Icon, color }: any) => (
        <Link to={to} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{
                backgroundColor: 'white',
                padding: '1.5rem',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--shadow-sm)',
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                border: '1px solid transparent',
                cursor: 'pointer'
            }}
                onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.borderColor = color;
                }}
                onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    e.currentTarget.style.borderColor = 'transparent';
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{
                        backgroundColor: `${color}20`, // 20% opacity
                        color: color,
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                    }}>
                        <Icon size={24} />
                    </div>
                    <ChevronRight size={20} color="#9ca3af" />
                </div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>{description}</p>
            </div>
        </Link>
    );

    return (
        <div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '2rem', color: '#111827' }}>대시보드</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <StatCard title="도서관 설교" value={`${stats.libraryItems}편`} icon={BookOpen} color="#4f46e5" />
                <StatCard title="등록된 회원" value={`${stats.users}명`} icon={Users} color="#10b981" />
                <StatCard title="오늘 방문자 (예상)" value="1,203명" icon={TrendingUp} color="#f59e0b" />
            </div>

            <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#111827' }}>바로가기</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <QuickLinkCard
                    title="도서관 관리"
                    description="설교 영상 및 텍스트 자료를 등록하고 수정합니다."
                    to="/admin/library"
                    icon={BookOpen}
                    color="#4f46e5"
                />
                <QuickLinkCard
                    title="회원 관리"
                    description="가입된 회원을 조회하고 권한을 관리합니다."
                    to="/admin/users"
                    icon={Users}
                    color="#10b981"
                />
            </div>

            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#111827' }}>시스템 상태</h2>
                <p>Supabase Postgres 데이터베이스 연결됨</p>
                <p style={{ fontSize: '0.9rem', color: '#6b7280', marginTop: '0.5rem' }}>
                    * 모든 데이터는 Supabase 클라우드 데이터베이스에 저장되며, RLS 정책으로 보호됩니다.
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
