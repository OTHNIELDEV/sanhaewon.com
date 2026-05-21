import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Play, RotateCcw, ExternalLink, AlertTriangle, FileAudio, Printer, X, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { AnimatePresence, motion } from 'framer-motion';
import { LibraryService } from '../services/LibraryService';
import { useAuth } from '../context/AuthContext';
import { HistoryService } from '../services/HistoryService';

// --- Helper ---
const getFileType = (url: string) => {
    if (!url) return 'none';
    const lowerUrl = url.toLowerCase();
    if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) return 'youtube';
    if (lowerUrl.includes('vimeo.com')) return 'vimeo';
    const ext = url.split('.').pop()?.toLowerCase();
    if (ext === 'mp4') return 'video';
    if (ext === 'wma' || ext === 'rm' || ext === 'mp3' || ext === 'wav') return 'audio-legacy';
    return 'unknown';
};

const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};



const CalebLibrary2: React.FC = () => {
    // --- Global State ---
    const { user } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [scriptureQuery, setScriptureQuery] = useState(''); // Dedicated Scripture Search
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15); // Default 15
    const [selectedItem, setSelectedItem] = useState<CalebLibrary2Item | null>(null);
    const [videoError, setVideoError] = useState<string | null>(null);

    // Track History when item opens
    useEffect(() => {
        if (selectedItem && user) {
            void HistoryService.addToHistory(user.id, {
                contentId: selectedItem.ID,
                contentType: 'caleb_library',
                title: selectedItem.Title,
            });
        }
    }, [selectedItem, user]);

    // --- Auto Scroll State ---
    const [isAutoScroll, setIsAutoScroll] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const animationFrameRef = useRef<number | null>(null);

    // 1. Open Item
    const handleOpenItem = (item: CalebLibrary2Item) => {
        setSelectedItem(item);
        setVideoError(null);
        setIsAutoScroll(true);
        setIsPlaying(false);
    };

    // 2. Auto Scroll Loop (Proportional)
    useEffect(() => {
        const loop = () => {
            if (isAutoScroll && videoRef.current && contentRef.current && !videoRef.current.paused) {
                const video = videoRef.current;
                const content = contentRef.current;

                if (video.duration > 0) {
                    const progress = video.currentTime / video.duration;
                    const maxScroll = content.scrollHeight - content.clientHeight;
                    // Smoothly interpolate? Direct assignment is fine for frame-by-frame
                    content.scrollTop = progress * maxScroll;
                }
            }
            animationFrameRef.current = requestAnimationFrame(loop);
        };

        if (isPlaying) {
            animationFrameRef.current = requestAnimationFrame(loop);
        }

        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [isPlaying, isAutoScroll]);

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    // Metadata loaded - just ready
    const handleLoadedMetadata = () => { };



    // --- Sort & Filter Logic ---
    const [allItems, setAllItems] = useState<CalebLibrary2Item[]>([]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const data = await LibraryService.getAll();
            data.sort((a, b) => {
                const idA = parseInt(a.ID);
                const idB = parseInt(b.ID);
                if (!isNaN(idA) && !isNaN(idB)) return idB - idA;
                return 0;
            });
            if (!cancelled) setAllItems(data);
        })();
        return () => { cancelled = true; };
    }, []);

    const filteredItems = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const sQuery = scriptureQuery.trim().toLowerCase();

        return allItems.filter(item => {
            const matchesSearch = query === '' ||
                (item.Title || '').toLowerCase().includes(query) ||
                (item.Content || '').toLowerCase().includes(query);
            // Removed wr_2 from general search to keep it specific, or keep it?
            // User asked for "Scripture Search Function", implying specificity.
            // Let's keep General for Title/Content, and Scripture for Verse.

            const matchesScripture = sQuery === '' || (item.wr_2 || '').toLowerCase().includes(sQuery);

            const matchesCategory = selectedCategory === '' || item.Category === selectedCategory;
            const matchesSubCategory = selectedSubCategory === '' || item.SubCategory === selectedSubCategory;

            return matchesSearch && matchesScripture && matchesCategory && matchesSubCategory;
        });
    }, [searchQuery, scriptureQuery, selectedCategory, selectedSubCategory, allItems]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, scriptureQuery, selectedCategory, selectedSubCategory]);

    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    const paginatedItems = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredItems.slice(start, start + itemsPerPage);
    }, [filteredItems, currentPage, itemsPerPage]);

    const categories = useMemo(() => {
        const set = new Set<string>();
        allItems.forEach(item => { if (item.Category) set.add(item.Category); });
        return Array.from(set).sort();
    }, [allItems]);

    const subCategories = useMemo(() => {
        const set = new Set<string>();
        allItems.forEach(item => {
            if (selectedCategory && item.Category !== selectedCategory) return;
            if (item.SubCategory) set.add(item.SubCategory);
        });
        return Array.from(set).sort();
    }, [allItems, selectedCategory]);

    const handleReset = () => {
        setSearchQuery('');
        setScriptureQuery('');
        setSelectedCategory('');
        setSelectedSubCategory('');
        setCurrentPage(1);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadPdf = async (item: CalebLibrary2Item) => {
        if (!item.Content) return;

        try {
            // Constants for A4 & Margins (in mm)
            const PAGE_WIDTH = 210;
            const PAGE_HEIGHT = 297;
            const MARGIN = 25; // 25mm margin on all sides
            const CONTENT_WIDTH = PAGE_WIDTH - (MARGIN * 2); // 160mm
            const CONTENT_HEIGHT = PAGE_HEIGHT - (MARGIN * 2); // 247mm

            // Create a temporary container for PDF generation
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'fixed';
            tempContainer.style.top = '-9999px';
            tempContainer.style.left = '0';
            tempContainer.style.width = `${CONTENT_WIDTH}mm`; // Restrict width to printable area
            tempContainer.style.backgroundColor = 'white';
            tempContainer.style.fontFamily = "'Noto Serif KR', serif";
            tempContainer.style.color = '#000';

            // Inject styles to ensure <p> tags have proper spacing
            const style = document.createElement('style');
            style.innerHTML = `
                .content-body p { margin-bottom: 24px; line-height: 1.8; }
                .content-body { white-space: pre-wrap; } /* Fallback */
            `;
            tempContainer.appendChild(style);

            // Structure the content
            const contentDiv = document.createElement('div');
            contentDiv.innerHTML = `
                <div style="margin-bottom: 3rem;">
                    <div style="font-size: 14pt; color: #666; margin-bottom: 10px;">${item.Category} ${item.SubCategory ? `&gt; ${item.SubCategory}` : ''}</div>
                    <h1 style="font-size: 32pt; font-weight: bold; margin-bottom: 20px; line-height: 1.3;">${item.Title}</h1>
                    ${item.wr_2 ? `<div style="font-size: 16pt; color: #444; margin-bottom: 20px;">[${item.wr_2}]</div>` : ''}
                    <hr style="border: 0; border-top: 2px solid #333; margin-bottom: 30px;" />
                </div>
                <div class="content-body" style="font-size: 14pt; line-height: 2.0; text-align: justify; word-break: keep-all;">
                    ${item.Content}
                </div>
            `;
            tempContainer.appendChild(contentDiv);

            document.body.appendChild(tempContainer);

            // Use html2canvas to create an image of the content
            const sourceCanvas = await html2canvas(tempContainer, {
                scale: 2, // Higher scale for better quality
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            const imgWidthPx = sourceCanvas.width;
            const imgHeightPx = sourceCanvas.height;
            const sourceCtx = sourceCanvas.getContext('2d');

            // Calculate height of one page in pixels (proportional to printable aspect ratio)
            const maxPageHeightPx = Math.floor((imgWidthPx * CONTENT_HEIGHT) / CONTENT_WIDTH);

            const pdf = new jsPDF('p', 'mm', 'a4');

            // Helper: Find valid slice position (avoid cutting text)
            const findSafeCutData = (startY: number, maxH: number) => {
                // If the remaining content is smaller than a page, just take it all
                if (startY + maxH >= imgHeightPx) {
                    return imgHeightPx - startY;
                }

                if (!sourceCtx) return maxH;

                // Scan upward from the max height to find a whitespace gap
                const scanRange = Math.floor(maxH * 0.2); // Look back up to 20%
                const searchEndY = startY + maxH;
                const searchStartY = searchEndY - scanRange;

                const checkHeight = searchEndY - searchStartY;

                try {
                    const imgData = sourceCtx.getImageData(0, searchStartY, imgWidthPx, checkHeight);
                    const data = imgData.data;

                    // Scan rows from bottom (best split point) to top
                    // We check full rows for "whiteness"
                    for (let row = checkHeight - 1; row >= 0; row--) {
                        let isRowWhite = true;
                        // Check every 5th pixel for performance
                        for (let col = 0; col < imgWidthPx; col += 5) {
                            const idx = (row * imgWidthPx + col) * 4;
                            const r = data[idx];
                            const g = data[idx + 1];
                            const b = data[idx + 2];

                            // If any pixel is dark (text), this row is not safe
                            // Using < 250 as threshold for "not white"
                            if (r < 250 || g < 250 || b < 250) {
                                isRowWhite = false;
                                break;
                            }
                        }

                        if (isRowWhite) {
                            // Found a white row! Return height relative to startY
                            return (searchStartY - startY) + row;
                        }
                    }
                } catch (e) {
                    console.warn("Pixel reading failed, falling back to hard cut", e);
                }

                return maxH; // Fallback: Hard cut if no gap found
            };

            // Pass 1: Simulate cuts to count total pages
            let simY = 0;
            const cutHeights: number[] = [];

            while (simY < imgHeightPx) {
                const h = findSafeCutData(simY, maxPageHeightPx);
                cutHeights.push(h);
                simY += h;
            }
            const totalPages = cutHeights.length;

            // Pass 2: Render Pages
            let currentYPx = 0;
            for (let i = 0; i < totalPages; i++) {
                if (i > 0) pdf.addPage();

                const hPx = cutHeights[i];

                // Create a temporary canvas for this slice
                const sliceCanvas = document.createElement('canvas');
                sliceCanvas.width = imgWidthPx;
                sliceCanvas.height = hPx;
                const ctx = sliceCanvas.getContext('2d');

                if (ctx) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
                    ctx.drawImage(
                        sourceCanvas,
                        0, currentYPx, imgWidthPx, hPx,
                        0, 0, imgWidthPx, hPx
                    );
                    const sliceData = sliceCanvas.toDataURL('image/png');
                    const sliceHeightMm = (hPx * CONTENT_WIDTH) / imgWidthPx;

                    pdf.addImage(sliceData, 'PNG', MARGIN, MARGIN, CONTENT_WIDTH, sliceHeightMm);

                    // Footer
                    pdf.setFontSize(10);
                    pdf.setTextColor(150);
                    pdf.text(`${i + 1} / ${totalPages}`, PAGE_WIDTH / 2, PAGE_HEIGHT - 15, { align: 'center' });
                }
                currentYPx += hPx;
            }

            pdf.save(`${item.Title}.pdf`);
            document.body.removeChild(tempContainer);

        } catch (error) {
            console.error("PDF Download failed:", error);
            alert("자료 다운로드 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
        }
    };

    const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';

    return (
        <div className="container py-5 mt-5">
            <div className="text-center mb-5 no-print">
                <h1 className="display-4 fw-bold text-primary mb-3">갈렙도서관</h1>
                <p className="lead text-muted">방대한 말씀 유산을 카테고리와 검색으로 만나보세요.</p>
                {isHttps && (
                    <div className="alert alert-warning py-2 small d-inline-block shadow-sm">
                        <AlertTriangle size={16} className="me-2 text-warning align-middle" />
                        현재 보안 연결(HTTPS) 사용 중입니다. 일부 방송 링크(HTTP)가 브라우저에서 차단될 수 있습니다.
                    </div>
                )}
            </div>

            {/* Search and Filters */}
            <div className="card shadow-sm border-0 mb-4 overflow-hidden no-print">
                <div className="card-body p-4">
                    <div className="row g-3">
                        <div className="col-md-3">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">
                                    <Search className="text-muted" size={18} />
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 ps-0"
                                    placeholder="제목, 내용 검색"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">
                                    <Search className="text-muted" size={18} />
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0 ps-0"
                                    placeholder="성경 본문 검색 (예: 창 1:1)"
                                    value={scriptureQuery}
                                    onChange={(e) => setScriptureQuery(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="col-md-3">
                            <select className="form-select" value={selectedCategory} onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubCategory(''); }}>
                                <option value="">대분류 전체</option>
                                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </div>
                        <div className="col-md-2">
                            <select className="form-select" value={selectedSubCategory} onChange={(e) => setSelectedSubCategory(e.target.value)}>
                                <option value="">중분류 전체</option>
                                {subCategories.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                            </select>
                        </div>
                        <div className="col-md-1">
                            <button className="btn btn-outline-secondary w-100" onClick={handleReset} title="필터 초기화">
                                <RotateCcw size={18} />
                            </button>
                        </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <select
                            className="form-select form-select-sm"
                            style={{ width: 'auto' }}
                            value={itemsPerPage}
                            onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                        >
                            <option value={15}>15개씩 보기</option>
                            <option value={25}>25개씩 보기</option>
                            <option value={50}>50개씩 보기</option>
                            <option value={100}>100개씩 보기</option>
                            <option value={200}>200개씩 보기</option>
                            <option value={300}>300개씩 보기</option>
                            <option value={1000}>1000개씩 보기</option>
                        </select>
                        <span className="text-muted small">총 <strong>{filteredItems.length}</strong>개의 결과</span>
                    </div>
                </div>
            </div>

            {/* List Table */}
            <div className="table-responsive bg-white rounded shadow-sm no-print">
                <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                        <tr>
                            <th style={{ width: '60px' }} className="text-center">No.</th>
                            <th style={{ width: '180px' }}>분류</th>
                            <th>제목</th>
                            <th className="d-none d-lg-table-cell" style={{ width: '180px' }}>성경본문</th>
                            <th style={{ width: '100px' }} className="text-center">방송</th>
                            <th style={{ width: '80px' }} className="text-center">자료</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedItems.map((item, index) => {
                            // Calculate continuous display number: Total - (PageOffset + Index)
                            const displayNo = filteredItems.length - ((currentPage - 1) * itemsPerPage + index);
                            // Display Scripture (wr_2) instead of Content Summary
                            const scripture = item.wr_2 || '';
                            const fileType = getFileType(item.VideoLink);
                            return (
                                <tr key={item.ID}>
                                    <td className="text-center text-muted small">{displayNo}</td>
                                    <td>
                                        <span className="badge bg-primary-subtle text-primary border border-primary-subtle fw-normal">{item.Category}</span>
                                        {item.SubCategory && <span className="ms-1 badge bg-secondary-subtle text-secondary border border-secondary-subtle fw-normal">{item.SubCategory}</span>}
                                    </td>
                                    <td>
                                        <div className="fw-medium text-dark content-link" style={{ cursor: 'pointer' }} onClick={() => handleOpenItem(item)}>
                                            {item.Title}
                                        </div>
                                    </td>
                                    <td className="d-none d-lg-table-cell">
                                        <div className="text-muted small text-truncate content-link" style={{ maxWidth: '400px', cursor: 'pointer' }} onClick={() => handleOpenItem(item)}>
                                            {scripture}
                                        </div>
                                    </td>
                                    <td className="text-center">
                                        <button
                                            className={`btn btn-sm d-inline-flex align-items-center gap-1 ${!item.VideoLink ? 'btn-outline-light text-muted disabled' : 'btn-outline-primary'}`}
                                            onClick={() => item.VideoLink && handleOpenItem(item)}
                                            disabled={!item.VideoLink}
                                            style={{ width: '85px', justifyContent: 'center' }}
                                        >
                                            {fileType === 'audio-legacy' ? <FileAudio size={14} /> : <Play size={14} />}
                                            {fileType === 'audio-legacy' ? '오디오' : '방송보기'}
                                        </button>
                                    </td>
                                    <td className="text-center">
                                        {/* Material Download Button */}
                                        {item.Content ? (
                                            <button
                                                className="btn btn-sm btn-outline-secondary rounded-circle p-0 d-inline-flex align-items-center justify-content-center border-0 hover-shadow"
                                                onClick={(e) => { e.stopPropagation(); handleDownloadPdf(item); }}
                                                title="자료 다운로드 (PDF)"
                                                style={{ width: '30px', height: '30px', backgroundColor: '#f8f9fa' }}
                                            >
                                                <Download size={16} className="text-dark" />
                                            </button>
                                        ) : (
                                            <span className="text-muted small">-</span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-4 no-print">
                    <nav aria-label="Page navigation">
                        <ul className="pagination">
                            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}>
                                    <ChevronLeft size={16} />
                                </button>
                            </li>

                            {/* Simple Logic: Show Current Page Context or All if small */}
                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                // Logic to center the current page range
                                let p = currentPage - 2 + i;
                                if (currentPage < 3) p = i + 1;
                                if (currentPage > totalPages - 2) p = totalPages - 4 + i;
                                if (p < 1) p = 1; // clamp
                                if (totalPages < 5) p = i + 1; // if less than 5 pages, just show 1..N

                                if (p > totalPages) return null;

                                return (
                                    <li key={p} className={`page-item ${currentPage === p ? 'active' : ''}`}>
                                        <button className="page-link" onClick={() => setCurrentPage(p)}>
                                            {p}
                                        </button>
                                    </li>
                                );
                            }).filter(Boolean)}

                            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                                <button className="page-link" onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}>
                                    <ChevronRight size={16} />
                                </button>
                            </li>
                        </ul>
                    </nav>
                </div>
            )}

            {/* Unified Modal */}
            <AnimatePresence>
                {selectedItem && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="modal show d-block no-print"
                        tabIndex={-1}
                        style={{ backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 2000 }}
                        onClick={() => setSelectedItem(null)}
                    >
                        <motion.div
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                            className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="modal-content border-0 shadow-lg overflow-hidden" style={{ maxHeight: '90vh' }}>
                                <div className="modal-header bg-white border-bottom py-3 px-4 d-flex align-items-center">
                                    <div className="flex-grow-1">
                                        <div className="text-primary small fw-bold mb-1 d-flex align-items-center gap-2">
                                            <span>{selectedItem.Category}</span>
                                            {selectedItem.SubCategory && (
                                                <>
                                                    <ChevronRight size={14} className="text-muted" />
                                                    <span>{selectedItem.SubCategory}</span>
                                                </>
                                            )}
                                        </div>
                                        <h4 className="modal-title fw-bold text-dark">{selectedItem.Title}</h4>
                                    </div>
                                    <div className="d-flex gap-2 ms-3 align-items-center">
                                        {/* Auto-Scroll Toggle */}
                                        {selectedItem.VideoLink && getFileType(selectedItem.VideoLink) === 'video' && (
                                            <button
                                                type="button"
                                                className={`btn btn-sm rounded-pill px-3 d-flex align-items-center gap-2 ${isAutoScroll ? 'btn-primary' : 'btn-light border'}`}
                                                onClick={() => setIsAutoScroll(!isAutoScroll)}
                                            >
                                                <span className={`badge rounded-circle p-1 ${isAutoScroll ? 'bg-white text-primary' : 'bg-secondary text-white'}`} style={{ width: '8px', height: '8px' }}> </span>
                                                자동 스크롤 {isAutoScroll ? 'ON' : 'OFF'}
                                            </button>
                                        )}
                                        <button type="button" className="btn btn-light btn-sm rounded-circle p-2" onClick={handlePrint}>
                                            <Printer size={20} className="text-secondary" />
                                        </button>
                                        <button type="button" className="btn btn-light btn-sm rounded-circle p-2" onClick={() => setSelectedItem(null)}>
                                            <X size={20} className="text-secondary" />
                                        </button>
                                    </div>
                                </div>
                                <div className="modal-body p-0 d-flex flex-column flex-lg-row">
                                    {/* Video Section */}
                                    {selectedItem.VideoLink && (
                                        <div className="video-section bg-black d-flex flex-column align-items-center justify-content-center"
                                            style={{ flex: '0 0 50%', minHeight: '300px', borderRight: '1px solid #dee2e6' }}>
                                            {getFileType(selectedItem.VideoLink) === 'video' ? (
                                                !videoError ? (
                                                    <video
                                                        ref={videoRef}
                                                        className="w-100 h-100 object-fit-contain"
                                                        controls
                                                        autoPlay
                                                        src={selectedItem.VideoLink}
                                                        onError={() => setVideoError('재생할 수 없는 형식이거나 연결이 거부되었습니다.')}
                                                        onLoadedMetadata={(e) => {
                                                            handleLoadedMetadata();
                                                            // Log total duration
                                                            if (user && selectedItem) {
                                                                void HistoryService.updateProgress(user.id, selectedItem.ID, e.currentTarget.currentTime, e.currentTarget.duration);
                                                            }
                                                        }}
                                                        onTimeUpdate={(e) => {
                                                            // Throttle updates: every ~5 seconds or significant change?
                                                            // For simplicity, update every time for now, or check modulo.
                                                            // LocalStorage is sync, so let's throttle slightly.
                                                            const time = e.currentTarget.currentTime;
                                                            if (Math.floor(time) % 5 === 0 && user && selectedItem) {
                                                                void HistoryService.updateProgress(user.id, selectedItem.ID, time, e.currentTarget.duration);
                                                            }
                                                        }}
                                                        onPlay={onPlay}
                                                        onPause={(e) => {
                                                            onPause();
                                                            // Force save on pause
                                                            if (user && selectedItem) {
                                                                void HistoryService.updateProgress(user.id, selectedItem.ID, e.currentTarget.currentTime, e.currentTarget.duration);
                                                            }
                                                        }}
                                                        onEnded={(e) => {
                                                            onEnded();
                                                            // Mark complete
                                                            if (user && selectedItem) {
                                                                void HistoryService.updateProgress(user.id, selectedItem.ID, e.currentTarget.duration, e.currentTarget.duration);
                                                            }
                                                        }}
                                                    >
                                                        Not Supported.
                                                    </video>
                                                ) : (
                                                    <div className="text-center text-white p-4">
                                                        <AlertTriangle size={48} className="text-warning mb-3" />
                                                        <h5 className="fw-bold">방송 재생 실패</h5>
                                                        <p className="small text-white-50">{videoError}</p>
                                                        <a href={selectedItem.VideoLink} target="_blank" rel="noopener noreferrer" className="btn btn-warning btn-sm">
                                                            <ExternalLink size={16} className="me-2" /> 새 창에서 열기
                                                        </a>
                                                    </div>
                                                )
                                            ) : getFileType(selectedItem.VideoLink) === 'youtube' ? (
                                                <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-black">
                                                    <iframe
                                                        width="100%"
                                                        height="100%"
                                                        src={`https://www.youtube.com/embed/${getYouTubeId(selectedItem.VideoLink)}?autoplay=1`}
                                                        title="YouTube video player"
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                        allowFullScreen
                                                    ></iframe>
                                                </div>
                                            ) : (
                                                <div className="text-center text-white">
                                                    <FileAudio size={48} className="text-white mb-3" />
                                                    <h5>오디오 파일</h5>
                                                    <a href={selectedItem.VideoLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline-light btn-sm mt-2">
                                                        <ExternalLink size={16} className="me-2" /> 다운로드/열기
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Content Section (Refactored to Sub-Component) */}
                                    <div className="content-section flex-grow-1 p-4"
                                        ref={contentRef}
                                        style={{
                                            backgroundColor: '#fff',
                                            overflowY: 'auto',
                                            maxHeight: selectedItem.VideoLink ? '90vh' : 'auto',
                                            fontFamily: "'Noto Serif KR', serif"
                                        }}>

                                        {/* 
                                            Logic:
                                            1. If ViewMode is 'html', render HTML directly.
                                            2. If ViewMode is 'sync' (and we have transcript), render TranscriptViewer.
                                         */}
                                        <div
                                            className="content-inner prose"
                                            style={{
                                                fontSize: '1.05rem',
                                                lineHeight: '1.8',
                                                color: '#333',
                                                paddingBottom: '50vh' // Extra space for scroll
                                            }}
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
                <div className="print-only d-none">
                    <div style={{ padding: '40px' }}>
                        <h1>{selectedItem.Title}</h1>
                        <div className="content-inner" dangerouslySetInnerHTML={{ __html: selectedItem.Content || '' }} />
                    </div>
                </div>
            )}

            <style>{`

                
                .bg-primary-subtle { background-color: #e7f1ff; }
                .text-primary { color: #006ce1 !important; }
                .border-primary-subtle { border-color: #cfe2ff !important; }
                .bg-secondary-subtle { background-color: #f8f9fa; }
                .text-secondary { color: #6c757d !important; }
                .border-secondary-subtle { border-color: #dee2e6 !important; }

                /* Text Formatting */
                .content-inner p { margin-bottom: 1.5em; line-height: 1.8; }
                .content-inner { white-space: pre-wrap; } /* Fallback if no tags */

                /* Interactive Transcript Styles */
                .sentence-span:hover:not(.active) {
                    background-color: #f0f0f0;
                    text-decoration: underline;
                    border-radius: 4px;
                }

                /* Responsive */
                @media (max-width: 991.98px) {
                    .modal-body.flex-lg-row { flex-direction: column !important; }
                    .video-section { flex: 0 0 auto !important; min-height: 250px !important; border-bottom: 1px solid #dee2e6; }
                }
                @media print {
                    .no-print { display: none !important; }
                    .print-only { display: block !important; }
                }
            `}</style>
        </div>
    );
};

export default CalebLibrary2;
