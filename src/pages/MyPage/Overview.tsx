import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, PlayCircle, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { HistoryService } from '../../services/HistoryService';

const Overview = () => {
    const { user } = useAuth();
    const [recentHistory, setRecentHistory] = useState<HistoryItem[]>([]);

    useEffect(() => {
        if (!user) return;
        let cancelled = false;
        (async () => {
            const history = await HistoryService.getHistory(user.id);
            if (!cancelled) setRecentHistory(history.slice(0, 5));
        })();
        return () => { cancelled = true; };
    }, [user]);

    if (!user) return null;

    return (
        <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>대시보드</h1>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                <div style={{ padding: '1.5rem', backgroundColor: '#ebf8ff', borderRadius: '8px', border: '1px solid #bee3f8' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', color: '#2b6cb0' }}>
                        <PlayCircle size={24} />
                        <span style={{ fontWeight: 600 }}>최근 시청</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2c5282' }}>
                        {recentHistory.length > 0 ? recentHistory.length : 0}건
                    </div>
                </div>
                {/* Placeholder for future stats */}
                <div style={{ padding: '1.5rem', backgroundColor: '#f0fff4', borderRadius: '8px', border: '1px solid #c6f6d5' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', color: '#2f855a' }}>
                        <BookOpen size={24} />
                        <span style={{ fontWeight: 600 }}>활동 상태</span>
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#276749' }}>
                        {user.role === 'admin' ? '관리자' : '일반 회원'}
                    </div>
                </div>
            </div>

            {/* Recent Activity */}
            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>최근 시청 기록</h2>
                    <Link to="/mypage/history" style={{ fontSize: '0.9rem', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        전체보기 <History size={14} />
                    </Link>
                </div>

                {recentHistory.length > 0 ? (
                    <div style={{ display: 'grid', gap: '1rem' }}>
                        {recentHistory.map(item => (
                            <div key={item.id} style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '1rem',
                                backgroundColor: '#f7fafc',
                                borderRadius: '8px',
                                border: '1px solid #edf2f7'
                            }}>
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    backgroundColor: '#e2e8f0',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginRight: '1rem'
                                }}>
                                    <PlayCircle size={20} color="#718096" />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600, color: '#2d3748', marginBottom: '0.2rem' }}>{item.title}</div>
                                    <div style={{ fontSize: '0.85rem', color: '#718096' }}>
                                        {new Date(item.watchedAt).toLocaleDateString()} {new Date(item.watchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                    {/* Progress Bar */}
                                    {item.duration && item.duration > 0 && (
                                        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <div style={{ flex: 1, height: '4px', backgroundColor: '#edf2f7', borderRadius: '2px', overflow: 'hidden' }}>
                                                <div style={{
                                                    width: `${Math.min(100, ((item.lastPosition || 0) / item.duration) * 100)}%`,
                                                    height: '100%',
                                                    backgroundColor: item.completed ? '#48bb78' : '#4299e1',
                                                    borderRadius: '2px'
                                                }} />
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: '#718096', minWidth: '30px', textAlign: 'right' }}>
                                                {Math.floor(((item.lastPosition || 0) / item.duration) * 100)}%
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {/* Could link to content if we map IDs back to URLs */}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: '#f7fafc', borderRadius: '8px', color: '#718096' }}>
                        아직 시청 기록이 없습니다.
                    </div>
                )}
            </div>
        </div>
    );
};

export default Overview;
