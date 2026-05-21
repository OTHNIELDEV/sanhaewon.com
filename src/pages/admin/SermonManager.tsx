import { useState, useEffect, useCallback } from 'react';
import { SermonService } from '../../services/SermonService';
import type { Sermon } from '../../services/SermonService';
import { Trash2, Edit, Plus, Search } from 'lucide-react';

const SermonManager = () => {
    const [sermons, setSermons] = useState<Sermon[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<Partial<Sermon>>({
        title: '',
        scripture: '',
        date: '',
        videoId: '',
        category: '예배',
        summary: ''
    });

    const loadData = useCallback(async () => {
        const { sermons } = await SermonService.getSermons();
        setSermons(sermons);
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const handleDelete = async (id: number) => {
        if (!confirm('정말 이 설교를 삭제하시겠습니까?')) return;
        try {
            await SermonService.deleteSermon(id);
            await loadData();
        } catch (e) {
            alert(`삭제 실패: ${(e as Error).message}`);
        }
    };

    const handleEdit = (sermon: Sermon) => {
        setEditingId(sermon.id);
        setFormData(sermon);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingId(null);
        setFormData({
            title: '',
            scripture: '',
            date: new Date().toISOString().split('T')[0].replace(/-/g, '.').substring(0, 7), // YYYY.MM default
            videoId: '',
            category: '예배',
            summary: ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const scripture = (formData.scripture ?? '').trim();
        const sermon: Omit<Sermon, 'id'> & { id?: number } = {
            title: formData.title ?? '',
            scripture,
            date: formData.date ?? '',
            videoId: formData.videoId ?? '',
            category: formData.category ?? '예배',
            summary: formData.summary ?? '',
            year: parseInt(formData.date?.split('.')[0] ?? `${new Date().getFullYear()}`, 10),
            book: scripture.split(' ')[0] || '기타',
        };
        if (editingId) sermon.id = editingId;

        try {
            await SermonService.saveSermon(sermon);
            setIsModalOpen(false);
            await loadData();
        } catch (err) {
            alert(`저장 실패: ${(err as Error).message}`);
        }
    };

    // Filter
    const filteredSermons = sermons.filter(s => s.title.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.8rem', color: '#111827' }}>설교 콘텐츠 관리</h1>
                <button
                    onClick={handleCreate}
                    style={{
                        backgroundColor: 'var(--color-primary)',
                        color: 'white',
                        padding: '0.75rem 1.5rem',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Plus size={18} /> 새 설교 등록
                </button>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '1.5rem', position: 'relative', maxWidth: '400px' }}>
                <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} />
                <input
                    type="text"
                    placeholder="제목 검색..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '0.8rem 1rem 0.8rem 2.8rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: 'var(--radius-sm)'
                    }}
                />
            </div>

            {/* List */}
            <div style={{ backgroundColor: 'white', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                    <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                        <tr>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#4b5563' }}>ID</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#4b5563' }}>썸네일</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#4b5563' }}>제목 / 날짜</th>
                            <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#4b5563' }}>성경 / 분류</th>
                            <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#4b5563' }}>관리</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSermons.map(sermon => (
                            <tr key={sermon.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                                <td style={{ padding: '1rem', color: '#6b7280' }}>{sermon.id}</td>
                                <td style={{ padding: '1rem' }}>
                                    <img
                                        src={`https://img.youtube.com/vi/${sermon.videoId}/default.jpg`}
                                        alt=""
                                        style={{ width: '60px', borderRadius: '4px' }}
                                    />
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>{sermon.title}</div>
                                    <div style={{ fontSize: '0.8rem', color: '#9ca3af' }}>{sermon.date}</div>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ marginBottom: '0.25rem' }}>{sermon.scripture}</div>
                                    <span style={{
                                        fontSize: '0.75rem',
                                        backgroundColor: '#eff6ff',
                                        color: '#3b82f6',
                                        padding: '0.2rem 0.5rem',
                                        borderRadius: '1rem'
                                    }}>
                                        {sermon.category}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right' }}>
                                    <button
                                        onClick={() => handleEdit(sermon)}
                                        style={{ marginRight: '0.5rem', padding: '0.5rem', color: '#4b5563', backgroundColor: '#f3f4f6', borderRadius: '4px' }}
                                    >
                                        <Edit size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(sermon.id)}
                                        style={{ padding: '0.5rem', color: '#ef4444', backgroundColor: '#fef2f2', borderRadius: '4px' }}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div style={{
                    position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                }}>
                    <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: 'var(--radius-lg)', width: '90%', maxWidth: '500px' }}>
                        <h2 style={{ marginBottom: '1.5rem' }}>{editingId ? '설교 수정' : '새 설교 등록'}</h2>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <input
                                type="text" placeholder="제목" required
                                value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })}
                                style={inputStyle}
                            />
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <input
                                    type="text" placeholder="성경 본문 (예: 마태복음 1:1)" required
                                    value={formData.scripture} onChange={e => setFormData({ ...formData, scripture: e.target.value })}
                                    style={inputStyle}
                                />
                                <input
                                    type="text" placeholder="날짜 (YYYY.MM)" required
                                    value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <input
                                type="text" placeholder="YouTube Video ID (예: xxxx-xxxx)" required
                                value={formData.videoId} onChange={e => setFormData({ ...formData, videoId: e.target.value })}
                                style={inputStyle}
                            />
                            <select
                                value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })}
                                style={inputStyle}
                            >
                                <option value="예배">예배</option>
                                <option value="가정">가정</option>
                                <option value="회개">회개</option>
                                <option value="언약">언약</option>
                                <option value="성탄">성탄</option>
                                <option value="기타">기타</option>
                            </select>
                            <textarea
                                placeholder="요약 / 설명"
                                value={formData.summary} onChange={e => setFormData({ ...formData, summary: e.target.value })}
                                style={{ ...inputStyle, minHeight: '100px' }}
                            />

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" style={btnPrimaryStyle}>저장하기</button>
                                <button type="button" onClick={() => setIsModalOpen(false)} style={btnSecStyle}>취소</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const inputStyle = {
    padding: '0.8rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid #d1d5db',
    fontSize: '1rem',
    width: '100%'
};

const btnPrimaryStyle = {
    backgroundColor: 'var(--color-primary)',
    color: 'white',
    padding: '1rem',
    borderRadius: 'var(--radius-sm)',
    flex: 1,
    fontWeight: '600'
};

const btnSecStyle = {
    backgroundColor: '#e5e7eb',
    color: '#374151',
    padding: '1rem',
    borderRadius: 'var(--radius-sm)',
    flex: 1,
    fontWeight: '600'
};

export default SermonManager;
