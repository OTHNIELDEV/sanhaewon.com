import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Sermon } from '../services/SermonService';
import { SermonService } from '../services/SermonService';
import { Play, Calendar, Book, Share2 } from 'lucide-react';
import '../styles/variables.css';

const SermonDetail = () => {
    const { id } = useParams<{ id: string }>();
    const [sermon, setSermon] = useState<Sermon | null>(null);
    const [related, setRelated] = useState<Sermon[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSermon = async () => {
            if (!id) return;
            setLoading(true);
            const data = await SermonService.getSermonById(parseInt(id));
            if (data) {
                setSermon(data);
                const relatedData = await SermonService.getRelatedSermons(data.id);
                setRelated(relatedData);
            }
            setLoading(false);
        };

        fetchSermon();
        // Scroll to top when id changes
        window.scrollTo(0, 0);
    }, [id]);

    if (loading) {
        return <div className="section container" style={{ textAlign: 'center' }}>설교 자료를 불러오는 중입니다...</div>;
    }

    if (!sermon) {
        return <div className="section container" style={{ textAlign: 'center' }}>설교를 찾을 수 없습니다.</div>;
    }

    return (
        <div>
            <section style={{ backgroundColor: '#000', padding: '0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ width: '100%', maxWidth: '1000px', aspectRatio: '16/9' }}>
                    {/* Mock Video Player - embedding YouTube */}
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${sermon.videoId}?autoplay=1`}
                        title={sermon.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '4rem' }}>
                        {/* Main Content */}
                        <div>
                            <span style={{
                                display: 'inline-block',
                                padding: '0.25rem 0.75rem',
                                backgroundColor: 'var(--color-bg-alt)',
                                color: 'var(--color-primary)',
                                borderRadius: '1rem',
                                fontSize: '0.9rem',
                                marginBottom: '1rem',
                                fontWeight: 600
                            }}>
                                {sermon.category}
                            </span>
                            <h1 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{sermon.title}</h1>
                            <div style={{ display: 'flex', gap: '2rem', color: 'var(--color-text-light)', borderBottom: '1px solid #eee', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <Calendar size={18} /> {sermon.date}
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                    <Book size={18} /> {sermon.scripture}
                                </div>
                            </div>

                            <div style={{ lineHeight: 1.8, fontSize: '1.05rem' }}>
                                <h3 style={{ marginBottom: '1rem' }}>말씀 요약</h3>
                                <p>{sermon.summary}</p>
                                <br />
                                <p style={{ color: 'var(--color-text-light)', fontSize: '0.95rem' }}>
                                    (본문 내용은 추후 원고 데이터베이스와 연동되어 전체 텍스트가 제공될 예정입니다.)
                                </p>
                            </div>

                            <div style={{ marginTop: '3rem', display: 'flex', gap: '1rem' }}>
                                <button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.5rem', border: '1px solid var(--color-bg-alt)', borderRadius: 'var(--radius-sm)' }}>
                                    <Share2 size={18} /> 공유하기
                                </button>
                                {/* Add to playlist button (Mock) */}
                                <button style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.5rem', border: '1px solid var(--color-bg-alt)', borderRadius: 'var(--radius-sm)' }}>
                                    나만의 저장소에 담기
                                </button>
                            </div>
                        </div>

                        {/* Sidebar (Related) */}
                        <div>
                            <h3 style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '2px solid var(--color-bg-alt)' }}>관련 설교</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {related.map(item => (
                                    <Link to={`/sermon-archive/${item.id}`} key={item.id} style={{ display: 'flex', gap: '1rem', textDecoration: 'none' }}>
                                        <div style={{ width: '120px', aspectRatio: '16/9', borderRadius: '4px', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                                            <img
                                                src={SermonService.getThumbnailUrl(item.videoId)}
                                                alt={item.title}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            />
                                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', backgroundColor: 'rgba(0,0,0,0.4)', padding: '4px', borderRadius: '50%' }}>
                                                <Play size={12} color="white" fill="white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h4 style={{ fontSize: '0.95rem', marginBottom: '0.3rem', color: 'var(--color-text)' }}>{item.title}</h4>
                                            <span style={{ fontSize: '0.85rem', color: '#999' }}>{item.date}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SermonDetail;
