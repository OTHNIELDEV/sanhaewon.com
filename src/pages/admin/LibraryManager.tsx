import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Trash2, Search, Video, Edit2, ExternalLink, Printer, X, AlertTriangle, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { LibraryService, type LibraryItem } from '../../services/LibraryService';

const LibraryManager = () => {
    const [items, setItems] = useState<LibraryItem[]>([]);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Search & Filter State
    const [searchQuery, setSearchQuery] = useState('');
    const [scriptureQuery, setScriptureQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');

    const [editingId, setEditingId] = useState<string | null>(null);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);

    // View Modal State
    const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
    const [videoError, setVideoError] = useState<string | null>(null);

    // Form State
    const [formData, setFormData] = useState<Partial<LibraryItem>>({
        Title: '',
        wr_4: '', // Date
        wr_2: '', // Bible Verse
        Category: '주일오전',
        SubCategory: '',
        Content: '',
        VideoLink: '',
    });

    const loadItems = useCallback(async () => {
        const all = await LibraryService.getAll();
        all.sort((a, b) => {
            const idA = parseInt(a.ID);
            const idB = parseInt(b.ID);
            if (!isNaN(idA) && !isNaN(idB)) return idB - idA;
            return 0;
        });
        setItems(all);
    }, []);

    useEffect(() => {
        void loadItems();
    }, [loadItems]);

    // Derived Categoriy Lists
    const categories = useMemo(() => {
        const set = new Set<string>();
        items.forEach(item => { if (item.Category) set.add(item.Category); });
        return Array.from(set).sort();
    }, [items]);

    const subCategories = useMemo(() => {
        const set = new Set<string>();
        items.forEach(item => {
            if (selectedCategory && item.Category !== selectedCategory) return;
            if (item.SubCategory) set.add(item.SubCategory);
        });
        return Array.from(set).sort();
    }, [items, selectedCategory]);

    // Reset page on filter change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, scriptureQuery, selectedCategory, selectedSubCategory]);

    const handleDelete = async (id: string) => {
        if (!window.confirm('정말 삭제하시겠습니까? (메인 페이지에서도 사라집니다)')) return;
        try {
            await LibraryService.deleteItem(id);
            await loadItems();
        } catch (e) {
            alert(`삭제 실패: ${(e as Error).message}`);
        }
    };

    const handleEdit = (item: LibraryItem) => {
        setFormData({
            Title: item.Title,
            wr_4: item.wr_4 || '',
            wr_2: item.wr_2 || '',
            Category: item.Category,
            SubCategory: item.SubCategory || '',
            Content: item.Content || '',
            VideoLink: item.VideoLink || '',
        });
        setEditingId(item.ID);
        setIsAddModalOpen(true);
    };

    const handleOpenAdd = () => {
        setFormData({
            Title: '',
            wr_4: new Date().toISOString().split('T')[0],
            wr_2: '',
            Category: '주일오전',
            SubCategory: '',
            Content: '',
            VideoLink: '',
        });
        setEditingId(null);
        setIsAddModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const itemData: Omit<LibraryItem, 'ID'> = {
            Title: formData.Title || '',
            wr_4: formData.wr_4 || '',
            wr_2: formData.wr_2 || '',
            Category: formData.Category || '주일오전',
            SubCategory: formData.SubCategory || '',
            Content: formData.Content || '',
            VideoLink: formData.VideoLink || '',
        };

        try {
            if (editingId) {
                await LibraryService.updateItem(editingId, itemData);
            } else {
                await LibraryService.addItem(itemData);
            }
            setIsAddModalOpen(false);
            setEditingId(null);
            await loadItems();
        } catch (err) {
            alert(`저장 실패: ${(err as Error).message}`);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const handleReset = () => {
        setSearchQuery('');
        setScriptureQuery('');
        setSelectedCategory('');
        setSelectedSubCategory('');
        setCurrentPage(1);
    };

    const filteredItems = useMemo(() => {
        const query = searchQuery.toLowerCase();
        const sQuery = scriptureQuery.toLowerCase();

        return items.filter(item => {
            const matchesSearch = query === '' ||
                (item.Title || '').toLowerCase().includes(query) ||
                (item.Content || '').toLowerCase().includes(query);

            const matchesScripture = sQuery === '' || (item.wr_2 || '').toLowerCase().includes(sQuery);
            const matchesCategory = selectedCategory === '' || item.Category === selectedCategory;
            const matchesSubCategory = selectedSubCategory === '' || item.SubCategory === selectedSubCategory;

            return matchesSearch && matchesScripture && matchesCategory && matchesSubCategory;
        });
    }, [items, searchQuery, scriptureQuery, selectedCategory, selectedSubCategory]);

    // Pagination Logic
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Helper for pagination range
    const getPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

        if (endPage - startPage + 1 < maxPagesToShow) {
            startPage = Math.max(1, endPage - maxPagesToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }
        return pageNumbers;
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', paddingBottom: '4rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#111827' }}>갈렙도서관 관리</h1>
                <button
                    onClick={handleOpenAdd}
                    style={{
                        backgroundColor: '#2563eb',
                        color: 'white',
                        padding: '0.75rem 1.5rem',
                        borderRadius: '0.5rem',
                        fontWeight: 500,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        boxShadow: '0 4px 6px -1px rgba(37, 99, 235, 0.2)',
                        border: 'none',
                        cursor: 'pointer'
                    }}
                >
                    <Plus className="h-5 w-5" />
                    새 설교 추가
                </button>
            </div>

            {/* Advanced Search & Filters */}
            <div style={{ backgroundColor: 'white', padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', marginBottom: '1.5rem', border: '1px solid #e5e7eb' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1rem' }}>
                    {/* General Search */}
                    <div style={{ gridColumn: 'span 3' }}>
                        <div style={{ position: 'relative' }}>
                            <Search className="h-5 w-5" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input
                                type="text"
                                placeholder="제목, 내용 검색"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem 0.75rem 2.75rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #e5e7eb',
                                    outline: 'none',
                                    fontSize: '0.875rem'
                                }}
                            />
                        </div>
                    </div>
                    {/* Scripture Search */}
                    <div style={{ gridColumn: 'span 3' }}>
                        <div style={{ position: 'relative' }}>
                            <Search className="h-5 w-5" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                            <input
                                type="text"
                                placeholder="성경 본문 검색 (예: 창 1:1)"
                                value={scriptureQuery}
                                onChange={(e) => setScriptureQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem 1rem 0.75rem 2.75rem',
                                    borderRadius: '0.5rem',
                                    border: '1px solid #e5e7eb',
                                    outline: 'none',
                                    fontSize: '0.875rem'
                                }}
                            />
                        </div>
                    </div>
                    {/* Category Filter */}
                    <div style={{ gridColumn: 'span 3' }}>
                        <select
                            value={selectedCategory}
                            onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubCategory(''); }}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem',
                                borderRadius: '0.5rem',
                                border: '1px solid #e5e7eb',
                                outline: 'none',
                                fontSize: '0.875rem',
                                backgroundColor: 'white'
                            }}
                        >
                            <option value="">대분류 전체</option>
                            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                    {/* SubCategory Filter */}
                    <div style={{ gridColumn: 'span 2' }}>
                        <select
                            value={selectedSubCategory}
                            onChange={(e) => setSelectedSubCategory(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '0.75rem 1rem',
                                borderRadius: '0.5rem',
                                border: '1px solid #e5e7eb',
                                outline: 'none',
                                fontSize: '0.875rem',
                                backgroundColor: 'white'
                            }}
                        >
                            <option value="">중분류 전체</option>
                            {subCategories.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                        </select>
                    </div>
                    {/* Reset Button */}
                    <div style={{ gridColumn: 'span 1' }}>
                        <button
                            onClick={handleReset}
                            title="필터 초기화"
                            style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '0.5rem',
                                border: '1px solid #e5e7eb',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                                color: '#6b7280'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}
                        >
                            <RotateCcw size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* List */}
            <div style={{
                backgroundColor: 'white',
                borderRadius: '1rem',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                overflow: 'hidden',
                border: '1px solid #e5e7eb'
            }}>
                <table style={{ minWidth: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ backgroundColor: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
                        <tr>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', width: '80px' }}>NO.</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', width: '220px' }}>분류</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>제목</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em' }}>성경본문</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', width: '100px' }}>방송보기</th>
                            <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', width: '120px' }}>관리</th>
                        </tr>
                    </thead>
                    <tbody style={{ backgroundColor: 'white' }}>
                        {paginatedItems.map((item, index) => (
                            <tr key={item.ID} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background-color 0.15s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'white'}>
                                <td style={{ padding: '1.5rem', textAlign: 'center', color: '#6b7280', fontSize: '0.875rem' }}>
                                    {filteredItems.length - ((currentPage - 1) * itemsPerPage + index)}
                                </td>
                                <td style={{ padding: '1.5rem' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            backgroundColor: '#e0e7ff',
                                            color: '#4338ca',
                                            borderRadius: '9999px',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {item.Category}
                                        </span>
                                        {item.SubCategory && (
                                            <span style={{
                                                padding: '0.25rem 0.5rem',
                                                fontSize: '0.7rem',
                                                fontWeight: 500,
                                                backgroundColor: '#f3f4f6',
                                                color: '#6b7280',
                                                borderRadius: '4px',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {item.SubCategory}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td style={{ padding: '1.5rem' }}>
                                    <span style={{ fontWeight: 600, color: '#111827', fontSize: '1rem' }}>{item.Title}</span>
                                </td>
                                <td style={{ padding: '1.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                                    {item.wr_2}
                                </td>
                                <td style={{ padding: '1.5rem', textAlign: 'center' }}>
                                    {item.VideoLink ? (
                                        <button
                                            onClick={() => {
                                                setSelectedItem(item);
                                                setVideoError(null);
                                            }}
                                            style={{
                                                display: 'inline-flex',
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                color: '#ef4444',
                                                padding: '0.5rem',
                                                borderRadius: '50%',
                                                backgroundColor: '#fef2f2',
                                                border: 'none',
                                                cursor: 'pointer'
                                            }}
                                            title="영상 보기"
                                        >
                                            <Video className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <span style={{ color: '#d1d5db' }}>-</span>
                                    )}
                                </td>
                                <td style={{ padding: '1.5rem', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                        <button
                                            onClick={() => handleEdit(item)}
                                            style={{ padding: '0.5rem', color: '#2563eb', cursor: 'pointer', borderRadius: '0.375rem', border: 'none', background: 'transparent' }}
                                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#eff6ff'}
                                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            title="수정"
                                        >
                                            <Edit2 className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.ID)}
                                            style={{ padding: '0.5rem', color: '#dc2626', cursor: 'pointer', borderRadius: '0.375rem', border: 'none', background: 'transparent' }}
                                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fef2f2'}
                                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            title="삭제"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredItems.length === 0 && (
                            <tr>
                                <td colSpan={5} style={{ padding: '4rem', textAlign: 'center', color: '#6b7280' }}>
                                    검색 결과가 없습니다.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {filteredItems.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '2rem', gap: '1rem' }}>
                    {/* Items Per Page Selector */}
                    <div style={{ marginRight: 'auto' }}>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            style={{
                                padding: '0.5rem',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                                color: '#4b5563',
                                fontSize: '0.875rem',
                                outline: 'none'
                            }}
                        >
                            <option value={15}>15개씩 보기</option>
                            <option value={25}>25개씩 보기</option>
                            <option value={50}>50개씩 보기</option>
                            <option value={100}>100개씩 보기</option>
                            <option value={200}>200개씩 보기</option>
                            <option value={300}>300개씩 보기</option>
                            <option value={1000}>1000개씩 보기</option>
                        </select>
                        <span style={{ marginLeft: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                            총 <strong>{filteredItems.length}</strong>개
                        </span>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            style={{
                                padding: '0.5rem 1rem',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                                backgroundColor: currentPage === 1 ? '#f3f4f6' : 'white',
                                color: currentPage === 1 ? '#9ca3af' : '#374151',
                                cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            이전
                        </button>

                        {getPageNumbers().map(pageNum => (
                            <button
                                key={pageNum}
                                onClick={() => handlePageChange(pageNum)}
                                style={{
                                    padding: '0.5rem 1rem',
                                    border: pageNum === currentPage ? '1px solid var(--color-primary)' : '1px solid #e5e7eb',
                                    borderRadius: '0.5rem',
                                    backgroundColor: pageNum === currentPage ? 'var(--color-primary)' : 'white',
                                    color: pageNum === currentPage ? 'white' : '#374151',
                                    fontWeight: pageNum === currentPage ? 600 : 400,
                                    cursor: 'pointer'
                                }}
                            >
                                {pageNum}
                            </button>
                        ))}

                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            style={{
                                padding: '0.5rem 1rem',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.5rem',
                                backgroundColor: currentPage === totalPages ? '#f3f4f6' : 'white',
                                color: currentPage === totalPages ? '#9ca3af' : '#374151',
                                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                            }}
                        >
                            다음
                        </button>
                    </div>

                    <div style={{ marginLeft: 'auto', width: '150px' }}></div> {/* Spacer to center controls */}
                </div>
            )}

            {/* Add/Edit Modal */}
            {isAddModalOpen && (
                <div style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 50,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    backdropFilter: 'blur(4px)',
                    padding: '1rem'
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        borderRadius: '1rem',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                        width: '100%',
                        maxWidth: '42rem',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }}>
                        <div style={{ padding: '1.5rem 2rem', borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#111827' }}>
                                {editingId ? '설교 수정' : '새 설교 추가'}
                            </h2>
                            <button
                                onClick={() => setIsAddModalOpen(false)}
                                style={{ color: '#9ca3af', border: 'none', background: 'transparent', cursor: 'pointer', padding: '0.5rem', borderRadius: '50%' }}
                                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f3f4f6'; e.currentTarget.style.color = '#4b5563'; }}
                                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#9ca3af'; }}
                            >
                                <Plus className="h-6 w-6 transform rotate-45" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ padding: '2rem' }}>
                            <div style={{ display: 'grid', gap: '1.5rem' }}>
                                {/* Title */}
                                <div>
                                    <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>설교 제목</label>
                                    <input
                                        required
                                        type="text"
                                        placeholder="제목을 입력하세요"
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                        value={formData.Title}
                                        onChange={(e) => setFormData({ ...formData, Title: e.target.value })}
                                    />
                                </div>

                                {/* Date & Categories */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
                                    <div>
                                        <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>날짜</label>
                                        <input
                                            required
                                            type="date"
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                            value={formData.wr_4}
                                            onChange={(e) => setFormData({ ...formData, wr_4: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>대분류</label>
                                        <input
                                            type="text"
                                            list="categories"
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                            value={formData.Category}
                                            onChange={(e) => setFormData({ ...formData, Category: e.target.value })}
                                        />
                                        <datalist id="categories">
                                            <option value="주일오전" />
                                            <option value="주일오후" />
                                            <option value="수요예배" />
                                            <option value="금요철야" />
                                            <option value="새벽예배" />
                                        </datalist>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>중분류</label>
                                        <input
                                            type="text"
                                            style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                            value={formData.SubCategory}
                                            onChange={(e) => setFormData({ ...formData, SubCategory: e.target.value })}
                                            placeholder="선택 (옵션)"
                                        />
                                    </div>
                                </div>

                                {/* Scripture */}
                                <div>
                                    <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>성경 본문 (wr_2)</label>
                                    <input
                                        type="text"
                                        placeholder="예: 요한복음 3:16"
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                        value={formData.wr_2}
                                        onChange={(e) => setFormData({ ...formData, wr_2: e.target.value })}
                                    />
                                </div>

                                {/* Video Link */}
                                <div>
                                    <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>동영상/오디오 URL</label>
                                    <div style={{ position: 'relative' }}>
                                        <Video style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', width: '1.25rem', height: '1.25rem' }} />
                                        <input
                                            type="text"
                                            placeholder="http://example.com/video.mp4"
                                            style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem' }}
                                            value={formData.VideoLink}
                                            onChange={(e) => setFormData({ ...formData, VideoLink: e.target.value })}
                                        />
                                    </div>
                                </div>

                                {/* Content */}
                                <div>
                                    <label style={{ display: 'block', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6b7280', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.5rem' }}>설교 내용 (HTML)</label>
                                    <textarea
                                        placeholder="설교 요약이나 주요 내용을 입력하세요 (HTML 태그 사용 가능)..."
                                        style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', fontSize: '0.95rem', minHeight: '12rem', fontFamily: 'monospace' }}
                                        value={formData.Content}
                                        onChange={(e) => setFormData({ ...formData, Content: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    style={{ padding: '0.75rem 1.5rem', color: '#374151', backgroundColor: '#f3f4f6', borderRadius: '0.5rem', border: 'none', fontWeight: 500, cursor: 'pointer' }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#e5e7eb'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                                >
                                    취소
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '0.75rem 1.5rem', color: 'white', backgroundColor: 'var(--color-primary)', borderRadius: '0.5rem', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4338ca'}
                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
                                >
                                    {editingId ? '수정 내용 저장' : '등록하기'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Video Modal */}
            <AnimatePresence>
                {selectedItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="modal show d-block no-print"
                        tabIndex={-1}
                        style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000, position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }}
                        onClick={() => setSelectedItem(null)}
                    >
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                            className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
                            style={{ margin: '1.75rem auto', maxWidth: '1140px', height: 'calc(100% - 3.5rem)' }}
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-content border-0 shadow-lg overflow-hidden" style={{ maxHeight: '90vh', backgroundColor: '#fff', borderRadius: '0.5rem', display: 'flex', flexDirection: 'column', width: '100%' }}>
                                <div className="modal-header bg-white border-bottom py-3 px-4 d-flex align-items-center" style={{ borderBottom: '1px solid #dee2e6' }}>
                                    <div className="flex-grow-1">
                                        <div className="text-primary small fw-bold mb-1 d-flex align-items-center gap-2" style={{ color: '#006ce1', fontSize: '0.875rem' }}>
                                            <span>{selectedItem.Category}</span>
                                        </div>
                                        <h4 className="modal-title fw-bold text-dark" style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>{selectedItem.Title}</h4>
                                    </div>
                                    <div className="d-flex gap-2 ms-3 align-items-center">
                                        <button type="button" className="btn btn-light btn-sm rounded-circle p-2" onClick={handlePrint} style={{ border: 'none', background: '#f8f9fa', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer' }}>
                                            <Printer size={20} className="text-secondary" style={{ color: '#6c757d' }} />
                                        </button>
                                        <button type="button" className="btn btn-light btn-sm rounded-circle p-2" onClick={() => setSelectedItem(null)} style={{ border: 'none', background: '#f8f9fa', borderRadius: '50%', padding: '0.5rem', cursor: 'pointer', marginLeft: '0.5rem' }}>
                                            <X size={20} className="text-secondary" style={{ color: '#6c757d' }} />
                                        </button>
                                    </div>
                                </div>
                                <div className="modal-body p-0 d-flex flex-column flex-lg-row" style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                                    {/* Video Section */}
                                    {selectedItem.VideoLink && (
                                        <div className="video-section bg-black d-flex flex-column align-items-center justify-content-center"
                                            style={{ flex: '0 0 50%', minHeight: '300px', borderRight: '1px solid #dee2e6', backgroundColor: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            {!videoError ? (
                                                (() => {
                                                    const getYouTubeId = (url: string) => {
                                                        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
                                                        const match = url.match(regExp);
                                                        return (match && match[2].length === 11) ? match[2] : null;
                                                    };

                                                    const youtubeId = getYouTubeId(selectedItem.VideoLink);

                                                    if (youtubeId) {
                                                        return (
                                                            <iframe
                                                                width="100%"
                                                                height="100%"
                                                                src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1`}
                                                                title={selectedItem.Title}
                                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                allowFullScreen
                                                                style={{ border: 'none' }}
                                                                onError={() => setVideoError('YouTube 영상 재생 중 오류가 발생했습니다.')}
                                                            />
                                                        );
                                                    } else {
                                                        return (
                                                            <video
                                                                className="w-100 h-100 object-fit-contain"
                                                                controls
                                                                autoPlay
                                                                src={selectedItem.VideoLink}
                                                                onError={() => setVideoError('재생할 수 없는 형식이거나 연결이 거부되었습니다.')}
                                                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                                            />
                                                        );
                                                    }
                                                })()
                                            ) : (
                                                <div className="text-center text-white p-4" style={{ textAlign: 'center', color: 'white', padding: '1.5rem' }}>
                                                    <AlertTriangle size={48} className="text-warning mb-3" style={{ color: '#ffc107', marginBottom: '1rem' }} />
                                                    <h5 className="fw-bold" style={{ fontWeight: 700 }}>방송 재생 실패</h5>
                                                    <p className="small text-white-50" style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem' }}>{videoError}</p>
                                                    <a href={selectedItem.VideoLink} target="_blank" rel="noopener noreferrer" className="btn btn-warning btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.5rem', fontSize: '0.875rem', color: '#000', backgroundColor: '#ffc107', border: '1px solid #ffc107', borderRadius: '0.25rem', textDecoration: 'none' }}>
                                                        <ExternalLink size={16} /> 새 창에서 열기
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Content Section */}
                                    <div className="content-section flex-grow-1 p-4"
                                        style={{
                                            backgroundColor: '#fff',
                                            overflowY: 'auto',
                                            flex: 1,
                                            padding: '1.5rem',
                                            fontFamily: "'Noto Serif KR', serif"
                                        }}>
                                        <div
                                            className="content-inner html-content"
                                            style={{ fontSize: '1.25rem', lineHeight: '1.8', color: '#2d3748' }}
                                            dangerouslySetInnerHTML={{ __html: selectedItem.Content || '' }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Print Only */}
            {selectedItem && (
                <div className="print-only" style={{ display: 'none' }}>
                    <div style={{ padding: '40px', fontFamily: "'Noto Serif KR', serif" }}>
                        <h1>{selectedItem.Title}</h1>
                        <hr />
                        <div dangerouslySetInnerHTML={{ __html: selectedItem.Content || '' }} />
                    </div>
                </div>
            )}

            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .print-only, .print-only * {
                        visibility: visible;
                        display: block !important;
                    }
                    .print-only {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default LibraryManager;
