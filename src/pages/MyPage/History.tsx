import { useEffect, useState, useCallback } from 'react';
import { Trash2, PlayCircle, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { HistoryService } from '../../services/HistoryService';

const History = () => {
    const { user } = useAuth();
    const [history, setHistory] = useState<HistoryItem[]>([]);

    const loadHistory = useCallback(async () => {
        if (!user) return;
        const data = await HistoryService.getHistory(user.id);
        setHistory(data);
    }, [user]);

    useEffect(() => {
        if (user) void loadHistory();
    }, [user, loadHistory]);

    const handleDelete = async (id: string) => {
        if (!confirm('이 기록을 삭제하시겠습니까?')) return;
        try {
            await HistoryService.removeFromHistory(id);
            await loadHistory();
        } catch (e) {
            alert(`삭제 실패: ${(e as Error).message}`);
        }
    };

    if (!user) return null;

    return (
        <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>시청 기록</h1>

            {history.length > 0 ? (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {history.map(item => (
                        <div key={item.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '1.25rem',
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                            transition: 'all 0.2s'
                        }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                backgroundColor: '#ebf8ff',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: '1rem',
                                color: '#3182ce'
                            }}>
                                <PlayCircle size={24} />
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#2d3748', marginBottom: '0.3rem' }}>
                                    {item.title}
                                </div>
                                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: '#718096' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                        <Calendar size={14} />
                                        {new Date(item.watchedAt).toLocaleDateString()}
                                    </span>
                                    <span>
                                        {new Date(item.watchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                    {/* <span style={{ color: item.completed ? '#38a169' : '#d69e2e', fontWeight: 500 }}>
                                        {item.completed ? '시청 완료' : '시청 중'}
                                    </span> */}
                                </div>
                                {/* Progress Bar */}
                                {item.duration && item.duration > 0 && (
                                    <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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

                            <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                title="기록 삭제"
                                style={{
                                    padding: '0.6rem',
                                    color: '#cbd5e0',
                                    backgroundColor: 'transparent',
                                    transition: 'color 0.2s',
                                    cursor: 'pointer'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.color = '#e53e3e'}
                                onMouseOut={(e) => e.currentTarget.style.color = '#cbd5e0'}
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={{
                    padding: '4rem',
                    textAlign: 'center',
                    backgroundColor: '#f7fafc',
                    borderRadius: '8px',
                    border: '1px dashed #cbd5e0',
                    color: '#718096'
                }}>
                    <PlayCircle size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                    <p>아직 시청 기록이 없습니다.</p>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>갈렙도서관에서 설교를 시청해보세요!</p>
                </div>
            )}
        </div>
    );
};

export default History;
