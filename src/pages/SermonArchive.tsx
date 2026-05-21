import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { Sermon } from '../services/SermonService';
import { SermonService } from '../services/SermonService';
import { Search, Play, Calendar, Book, ExternalLink } from 'lucide-react';
import '../styles/variables.css';

const SermonArchive = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBook, setSelectedBook] = useState('전체');
  const [availableBooks, setAvailableBooks] = useState<string[]>([]);

  // Advanced Search State
  const [isAdvancedSearchOpen, setIsAdvancedSearchOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchScripture, setSearchScripture] = useState('');
  const [searchCategory, setSearchCategory] = useState('');

  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination State
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 21;

  // Debounce Search Term
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch Books
  useEffect(() => {
    const fetchBooks = async () => {
      const books = await SermonService.getAvailableBooks();
      setAvailableBooks(['전체', ...books]);
    };
    fetchBooks();
  }, []);

  // Fetch Data
  useEffect(() => {
    setPage(1); // Reset page on filter change
    fetchData(1, true);
  }, [debouncedSearchTerm, selectedBook, startDate, endDate, searchScripture, searchCategory]);

  const fetchData = async (currentPage: number, reset: boolean) => {
    setLoading(true);
    const result = await SermonService.getSermons({
      query: debouncedSearchTerm,
      book: selectedBook,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      scripture: searchScripture || undefined,
      category: searchCategory || undefined,
      page: currentPage,
      limit: ITEMS_PER_PAGE
    });

    if (reset) {
      setSermons(result.sermons);
    } else {
      setSermons(prev => [...prev, ...result.sermons]);
    }

    if (result.sermons.length < ITEMS_PER_PAGE) {
      setHasMore(false);
    } else {
      setHasMore(true);
    }
    setLoading(false);
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchData(nextPage, false);
  };

  return (
    <div>
      {/* Header */}
      <section className="section" style={{ backgroundColor: 'var(--color-primary)', color: 'white', paddingBottom: '3rem' }}>
        <div className="container">
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'white' }}>갈렙3927</h1>
          <p style={{ opacity: 0.8, maxWidth: '600px' }}>
            40년간 선포된 진리의 말씀을 검색하고 청취할 수 있습니다. <br />
            갈렙 AI가 당신에게 맞는 말씀을 연결해드립니다.
          </p>

          <a
            href="http://caleb3927.org"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '1.5rem',
              padding: '0.8rem 1.5rem',
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '2rem',
              fontWeight: 600,
              backdropFilter: 'blur(5px)',
              border: '1px solid rgba(255, 255, 255, 0.4)',
              transition: 'background 0.2s',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
          >
            <ExternalLink size={18} /> caleb3927.org 방문하기
          </a>

          {/* Search Bar & Advanced Toggle */}
          <div style={{ marginTop: '3rem', maxWidth: '800px' }}>
            <div style={{
              position: 'relative',
              marginBottom: '1rem'
            }}>
              <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} />
              <input
                type="text"
                placeholder="설교 제목, 본문, 내용을 통합 검색합니다"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: '100%',
                  padding: '1.2rem 1rem 1.2rem 3.5rem',
                  fontSize: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}
              />
            </div>

            <button
              onClick={() => setIsAdvancedSearchOpen(!isAdvancedSearchOpen)}
              style={{
                background: 'transparent',
                border: '1px solid rgba(255,255,255,0.3)',
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-sm)',
                color: 'white',
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              {isAdvancedSearchOpen ? '상세 검색 닫기' : '상세 검색 열기'}
            </button>

            {/* Advanced Search Panel */}
            {isAdvancedSearchOpen && (
              <div style={{
                marginTop: '1rem',
                padding: '1.5rem',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: 'var(--radius-md)',
                backdropFilter: 'blur(5px)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  {/* Date Range */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', opacity: 0.9 }}>기간 설정</label>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          fontSize: '0.9rem',
                          color: '#333'
                        }}
                      />
                      <span>-</span>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          border: 'none',
                          fontSize: '0.9rem',
                          color: '#333'
                        }}
                      />
                    </div>
                  </div>

                  {/* Scripture */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', opacity: 0.9 }}>성경 본문</label>
                    <input
                      type="text"
                      placeholder="예: 마태복음 5장"
                      value={searchScripture}
                      onChange={(e) => setSearchScripture(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        fontSize: '0.9rem',
                        color: '#333'
                      }}
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', opacity: 0.9 }}>주제/분류</label>
                    <select
                      value={searchCategory}
                      onChange={(e) => setSearchCategory(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        border: 'none',
                        fontSize: '0.9rem',
                        color: '#333'
                      }}
                    >
                      <option value="">전체 (선택 안 함)</option>
                      <option value="예배">예배</option>
                      <option value="가정">가정</option>
                      <option value="회개">회개</option>
                      <option value="언약">언약</option>
                      <option value="성탄">성탄</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                  <button
                    onClick={() => {
                      setStartDate('');
                      setEndDate('');
                      setSearchScripture('');
                      setSearchCategory('');
                      setSearchTerm('');
                    }}
                    style={{
                      fontSize: '0.85rem',
                      color: 'rgba(255,255,255,0.7)',
                      background: 'none',
                      border: 'none',
                      textDecoration: 'underline',
                      cursor: 'pointer'
                    }}
                  >
                    필터 초기화
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Scripture Tabs */}
      <section className="section" style={{ padding: '2rem 0', borderBottom: '1px solid var(--color-bg-alt)' }}>
        <div className="container" style={{ overflow: 'hidden' }}>
          <div style={{
            display: 'flex',
            gap: '0.8rem',
            overflowX: 'auto',
            paddingBottom: '1rem',
            // Edge-to-Edge Logic
            margin: '0 -1rem',
            padding: '0 1rem',
            WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
            // Hide scrollbar but keep functionality
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {availableBooks.map(book => (
              <button
                key={book}
                onClick={() => setSelectedBook(book)}
                style={{
                  padding: '0.5rem 1.2rem',
                  borderRadius: '2rem',
                  border: `1px solid ${selectedBook === book ? 'var(--color-primary)' : '#e0e0e0'}`,
                  backgroundColor: selectedBook === book ? 'var(--color-primary)' : 'white',
                  color: selectedBook === book ? 'white' : 'var(--color-text)',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  flexShrink: 0
                }}>
                {book}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* List */}
      <section className="section">
        <div className="container">
          <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem' }}>설교 목록 ({sermons.length})</h2>

          {loading && page === 1 ? (
            <p>불러오는 중...</p>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
                {sermons.map(sermon => (
                  <Link to={`/sermon-archive/${sermon.id}`} key={sermon.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{
                      backgroundColor: 'white',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      boxShadow: 'var(--shadow-sm)',
                      border: '1px solid var(--color-bg-alt)',
                      transition: 'transform 0.2s',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column'
                    }}>
                      <div style={{ position: 'relative', paddingTop: '56.25%' /* 16:9 Aspect Ratio */ }}>
                        <img
                          src={SermonService.getThumbnailUrl(sermon.videoId)}
                          alt={sermon.title}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '50%',
                          left: '50%',
                          transform: 'translate(-50%, -50%)',
                          backgroundColor: 'rgba(0,0,0,0.5)',
                          borderRadius: '50%',
                          padding: '1rem'
                        }}>
                          <Play size={24} color="white" fill="white" />
                        </div>
                      </div>
                      <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--color-secondary)', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Book size={14} /> {sermon.scripture}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#999', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={14} /> {sermon.date}
                          </span>
                        </div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', lineHeight: 1.4, flex: 1 }}>{sermon.title}</h3>
                        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {sermon.summary}
                        </p>

                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Load More Button */}
              {hasMore && !loading && (
                <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                  <button
                    onClick={handleLoadMore}
                    style={{
                      padding: '0.8rem 2rem',
                      background: 'white',
                      border: '1px solid var(--color-primary)',
                      borderRadius: '2rem',
                      color: 'var(--color-primary)',
                      fontSize: '1rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    더 보기 (Load More)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default SermonArchive;
