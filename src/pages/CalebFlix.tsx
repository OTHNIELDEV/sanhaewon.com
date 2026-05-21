import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Play, Info, X, ChevronLeft, ChevronRight, Plus, ThumbsUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { LibraryService } from '../services/LibraryService';
import { groupVideosBySeries, type SeriesGroup } from '../utils/seriesGrouper';
import heroMain from '../assets/images/covers/hero_main.png';
import VideoPlayerOverlay from '../components/VideoPlayerOverlay';
// import { useAuth } from '../context/AuthContext';
// import { HistoryService } from '../services/HistoryService';

// --- Components ---

const SeriesRow = ({ title, series, onSelectSeries }: { title: string, series: SeriesGroup[], onSelectSeries: (s: SeriesGroup) => void }) => {
    const rowRef = useRef<HTMLDivElement>(null);

    const scroll = (direction: 'left' | 'right') => {
        if (rowRef.current) {
            const { current } = rowRef;
            const scrollAmount = direction === 'left' ? -current.offsetWidth * 0.8 : current.offsetWidth * 0.8;
            current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    return (
        <div className="mb-4 series-row-container">
            <h3 className="text-white fw-bold mb-2 px-4" style={{ fontSize: '1.2rem' }}>{title}</h3>
            <div className="position-relative group">
                <button
                    className="scroll-btn left d-none d-md-flex"
                    onClick={() => scroll('left')}
                >
                    <ChevronLeft size={32} />
                </button>

                <div
                    ref={rowRef}
                    className="d-flex overflow-x-auto px-4 pb-4 gap-2 scrollbar-hide"
                    style={{ scrollBehavior: 'smooth' }}
                >
                    {series.map((s) => (
                        <motion.div
                            key={s.id}
                            className="series-card position-relative flex-shrink-0 cursor-pointer rounded overflow-hidden"
                            style={{ width: '250px', aspectRatio: '16/9' }}
                            whileHover={{ scale: 1.05, zIndex: 10 }}
                            transition={{ duration: 0.3 }}
                            onClick={() => onSelectSeries(s)}
                        >
                            {/* Dynamic Gradient or Image Cover */}
                            {s.coverImage ? (
                                <div className="w-100 h-100 position-relative">
                                    <img
                                        src={s.coverImage}
                                        alt={s.seriesTitle}
                                        className="w-100 h-100 object-fit-cover"
                                    />
                                    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 text-center"
                                        style={{ background: 'rgba(0,0,0,0.4)' }}>
                                        <h4 className="text-white fw-bold text-shadow" style={{ fontSize: '1.1rem' }}>{s.seriesTitle}</h4>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    className="w-100 h-100 d-flex align-items-center justify-content-center p-3 text-center"
                                    style={{ background: s.color }}
                                >
                                    <h4 className="text-white fw-bold text-shadow" style={{ fontSize: '1.1rem' }}>{s.seriesTitle}</h4>
                                </div>
                            )}
                            <div className="card-badge bg-danger text-white position-absolute top-0 start-0 m-2 px-2 py-1 rounded small fw-bold" style={{ fontSize: '0.7rem' }}>
                                총 {s.episodes.length}강
                            </div>
                        </motion.div>
                    ))}
                </div>

                <button
                    className="scroll-btn right d-none d-md-flex"
                    onClick={() => scroll('right')}
                >
                    <ChevronRight size={32} />
                </button>
            </div>
        </div>
    );
};

// --- Main Page ---

// Helper to extract YouTube ID (duplicated from overlay for list rendering)
// Helper to extract YouTube ID
const getYouTubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

// Helper to clean up content text
const getCleanContent = (content: string) => {
    if (!content) return '';
    let clean = content.replace(/<[^>]*>/g, ''); // Strip HTML

    // Remove common metadata patterns based on the screenshot/data
    clean = clean.replace(/전체설교입니다\([^)]*\)/g, '');
    clean = clean.replace(/제목:.*?(?=\s|$)/g, ''); // Remove Title metadata
    clean = clean.replace(/본문:.*?(?=\s(\d|찬송)|$)/g, ''); // Remove Bible verse ref if likely followed by content
    clean = clean.replace(/찬송:.*?(?=\s|$)/g, '');

    // Clean up extra whitespace and specific markers
    clean = clean.replace(/#\d+/g, ''); // Remove #1, #2 etc
    clean = clean.replace(/\s{2,}/g, ' ').trim();

    return clean;
};

const CalebFlix: React.FC = () => {
    const [allSeries, setAllSeries] = useState<SeriesGroup[]>([]);
    const [featuredSeries, setFeaturedSeries] = useState<SeriesGroup | null>(null);
    const [selectedSeries, setSelectedSeries] = useState<SeriesGroup | null>(null);
    const [playingEpisode, setPlayingEpisode] = useState<CalebLibrary2Item | null>(null);
    // const [selectedEpisode, setSelectedEpisode] = useState<CalebLibrary2Item | null>(null);
    // const [scrolled, setScrolled] = useState(false);

    // Load Data
    useEffect(() => {
        let cancelled = false;
        (async () => {
            const rawData = await LibraryService.getAll();
            const grouped = groupVideosBySeries(rawData);
            if (cancelled) return;
            setAllSeries(grouped);

            if (grouped.length > 0) {
                const random = grouped[Math.floor(Math.random() * grouped.length)];
                setFeaturedSeries(random);
            }
        })();
        return () => { cancelled = true; };
    }, []);



    // Categorized Rows
    const categorizedSeries = useMemo(() => {
        const categories: Record<string, SeriesGroup[]> = {};
        allSeries.forEach(s => {
            // Use the category of the first episode as series category
            const cat = s.episodes[0]?.Category || '기타';
            if (!categories[cat]) categories[cat] = [];
            categories[cat].push(s);
        });
        return categories;
    }, [allSeries]);

    return (
        <div className="bg-black min-vh-100 text-white caleb-flix-page" style={{ paddingBottom: '100px' }}>
            {/* Global Styles for this page */}
            <style>{`
                .scrollbar-hide::-webkit-scrollbar { display: none; }
                .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
                
                .text-shadow { text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
                
                .scroll-btn {
                    position: absolute;
                    top: 0;
                    bottom: 0;
                    width: 50px;
                    background: rgba(0,0,0,0.5);
                    border: none;
                    color: white;
                    z-index: 20;
                    align-items: center;
                    justify-content: center;
                    opacity: 0;
                    transition: opacity 0.3s;
                }
                .group:hover .scroll-btn { opacity: 1; }
                .scroll-btn.left { left: 0; }
                .scroll-btn.right { right: 0; }
                
                .modal-backdrop-custom {
                    position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(0,0,0,0.8); z-index: 1050;
                }
            `}</style>

            {/* Hero Section */}
            <div className="position-relative hero-section" style={{ height: '70vh', minHeight: '500px' }}>
                {featuredSeries ? (
                    <>
                        {featuredSeries.coverImage ? (
                            <img
                                src={featuredSeries.coverImage}
                                alt={featuredSeries.seriesTitle}
                                className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                            />
                        ) : (
                            <div
                                className="w-100 h-100 position-absolute top-0 start-0"
                                style={{ background: featuredSeries.color }}
                            ></div>
                        )}
                        <div className="w-100 h-100 position-absolute top-0 start-0 bg-gradient-to-t"
                            style={{ background: 'linear-gradient(to top, #141414, transparent 90%)' }}></div>
                        <div className="w-100 h-100 position-absolute top-0 start-0 bg-gradient-to-r"
                            style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.8) 0%, transparent 100%)' }}></div>

                        <div className="container-fluid h-100 position-relative d-flex align-items-center px-5">
                            <div style={{ maxWidth: '600px' }}>
                                <div className="badge bg-danger mb-3 px-3 py-2 fw-bold">SERIES</div>
                                <h1 className="display-3 fw-bold mb-3 lh-1 text-white" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.9)' }}>{featuredSeries.seriesTitle}</h1>
                                <p className="lead mb-4 text-white-50" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.9)' }}>총 {featuredSeries.episodes.length}부작 강의 시리즈</p>

                                <div className="d-flex gap-3">
                                    <button className="btn btn-light btn-lg px-4 fw-bold d-flex align-items-center gap-2"
                                        onClick={() => {
                                            if (featuredSeries.episodes.length > 0) {
                                                setPlayingEpisode(featuredSeries.episodes[0]);
                                            } else {
                                                setSelectedSeries(featuredSeries);
                                            }
                                        }}
                                    >
                                        <Play fill="black" size={24} /> 재생
                                    </button>
                                    <button className="btn btn-secondary btn-lg px-4 fw-bold d-flex align-items-center gap-2 bg-opacity-75"
                                        onClick={() => setSelectedSeries(featuredSeries)}
                                    >
                                        <Info size={24} /> 상세 정보
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <img
                            src={heroMain}
                            alt="CalebFlix"
                            className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
                        />
                        <div className="w-100 h-100 position-absolute top-0 start-0 bg-gradient-to-t"
                            style={{ background: 'linear-gradient(to top, #141414, transparent 90%)' }}></div>
                        <div className="container-fluid h-100 position-relative d-flex align-items-center px-5">
                            <div>
                                <h1 className="display-1 fw-bold text-shadow">CalebFlix</h1>
                                <p className="lead text-white-50">말씀의 감동을 시리즈로 만나보세요.</p>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Content Rows */}
            <div className="mt-n5 position-relative z-index-10 pl-3">
                {/* 1. All Series Row (or Newest) */}
                <SeriesRow title="최근 등록된 시리즈" series={allSeries.slice(0, 10)} onSelectSeries={setSelectedSeries} />

                {/* 2. Category Rows */}
                {Object.entries(categorizedSeries).map(([cat, list]) => (
                    <SeriesRow key={cat} title={`${cat} 시리즈`} series={list} onSelectSeries={setSelectedSeries} />
                ))}
            </div>

            {/* Series Detail Modal */}
            <AnimatePresence>
                {selectedSeries && (
                    <div
                        className="modal-backdrop-custom d-flex align-items-center justify-content-center p-4"
                        onClick={() => setSelectedSeries(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-dark rounded-3 overflow-hidden shadow-lg position-relative d-flex flex-column"
                            style={{ width: '900px', maxWidth: '100%', maxHeight: '90vh', background: '#181818' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="position-absolute top-0 end-0 btn btn-dark rounded-circle m-3 p-2 z-index-20"
                                onClick={() => setSelectedSeries(null)}
                            >
                                <X size={24} />
                            </button>

                            {/* Modal Header */}
                            <div className="p-5 pb-4 position-relative d-flex align-items-end"
                                style={{
                                    background: selectedSeries.coverImage ? `url(${selectedSeries.coverImage}) center/cover no-repeat` : selectedSeries.color,
                                    minHeight: '350px'
                                }}
                            >
                                <div className="position-absolute top-0 start-0 w-100 h-100"
                                    style={{ background: selectedSeries.coverImage ? 'linear-gradient(to bottom, rgba(0,0,0,0.2) 0%, rgba(24,24,24,0.6) 50%, #181818 100%)' : 'linear-gradient(to bottom, transparent, #181818)' }}
                                ></div>
                                <div className="position-relative w-100">
                                    <h2 className="display-4 fw-bold mb-3 text-white" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.9)' }}>{selectedSeries.seriesTitle}</h2>
                                    <div className="d-flex align-items-center gap-3 text-white">
                                        <span className="badge bg-light text-dark fw-bold">{selectedSeries.episodes[0]?.Category}</span>
                                        <span>{selectedSeries.episodes.length} Episodes</span>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Header Actions - Mimicking Netflix */}
                            <div className="px-5 mb-4 d-flex align-items-center gap-3">
                                <button
                                    className="btn btn-light px-4 py-2 fw-bold d-flex align-items-center gap-2"
                                    onClick={() => {
                                        if (selectedSeries.episodes.length > 0) {
                                            setPlayingEpisode(selectedSeries.episodes[0]);
                                        }
                                    }}
                                >
                                    <Play fill="black" size={24} /> 재생
                                </button>
                                {/* Netflix-like icons */}
                                <button className="btn btn-outline-secondary rounded-circle p-2 border-secondary text-white-50 hover-text-white">
                                    <Plus size={20} />
                                </button>
                                <button className="btn btn-outline-secondary rounded-circle p-2 border-secondary text-white-50 hover-text-white">
                                    <ThumbsUp size={20} />
                                </button>
                            </div>

                            {/* Episode List */}
                            <div className="px-5 pb-5 overflow-y-auto custom-scrollbar flex-grow-1">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h4 className="fw-bold mb-0">회차</h4>
                                    <span className="text-white-50 fs-5">{selectedSeries.seriesTitle}</span>
                                </div>
                                <div className="d-flex flex-column gap-0 border-top border-secondary border-opacity-25">
                                    {selectedSeries.episodes.map((ep, idx) => {
                                        let thumbUrl = selectedSeries.coverImage; // Default to series cover
                                        const ytId = getYouTubeId(ep.VideoLink);
                                        if (ytId) {
                                            thumbUrl = `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`;
                                        }

                                        return (
                                            <div
                                                key={idx}
                                                className="d-flex align-items-center gap-4 p-4 border-bottom border-secondary border-opacity-25 hover-bg-dark-light cursor-pointer group"
                                                onClick={() => setPlayingEpisode(ep)}
                                            >
                                                <div className="fs-2 text-white-50 fw-light text-center" style={{ minWidth: '30px' }}>{idx + 1}</div>

                                                {/* Thumbnail */}
                                                <div
                                                    className="position-relative overflow-hidden rounded-2 video-thumbnail"
                                                    style={{
                                                        minWidth: '140px',
                                                        width: '140px',
                                                        height: '80px',
                                                        background: '#333'
                                                    }}
                                                >
                                                    {thumbUrl ? (
                                                        <img
                                                            src={thumbUrl}
                                                            alt={ep.Title}
                                                            className="w-100 h-100 object-fit-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-secondary bg-opacity-25">
                                                            <Play size={24} className="text-white-50" />
                                                        </div>
                                                    )}
                                                    {/* Play overlay on hover */}
                                                    <div className="position-absolute top-0 start-0 w-100 h-100 bg-black bg-opacity-50 d-flex align-items-center justify-content-center opacity-0 group-hover-opacity-100 transition-opacity">
                                                        <div className="rounded-circle border border-white p-2">
                                                            <Play fill="white" size={16} className="text-white" />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex-grow-1 d-flex justify-content-between align-items-center">
                                                    <div style={{ maxWidth: '70%' }}>
                                                        <h5 className="mb-2 fw-bold text-white fs-6">{ep.Title}</h5>
                                                        <p className="small text-white-50 mb-0 line-clamp-2">{getCleanContent(ep.Content).substring(0, 150)}</p>
                                                    </div>
                                                    <div className="text-white-50 small">
                                                        {/* Duration placeholder or minimal info */}
                                                        {ep.wr_2 || '설교'}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Video Player Overlay */}
            <AnimatePresence>
                {playingEpisode && (
                    <VideoPlayerOverlay
                        item={playingEpisode}
                        onClose={() => setPlayingEpisode(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};



export default CalebFlix;
