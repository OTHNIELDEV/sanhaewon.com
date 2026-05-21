
// --- Helper for Video Type ---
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

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';

// Assuming CalebLibrary2Item is global, otherwise import it. 
// If it errors regarding CalebLibrary2Item, we will check globals.

const VideoPlayerOverlay = ({ item, onClose }: { item: CalebLibrary2Item, onClose: () => void }) => {
    const fileType = getFileType(item.VideoLink);

    // Prevent body scroll when open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="position-fixed top-0 start-0 w-100 h-100 bg-black z-index-2000 d-flex flex-column"
            style={{ zIndex: 9999 }}
        >
            {/* Header / Controls Overlay */}
            <div className="d-flex align-items-center justify-content-between p-4 px-5 position-absolute top-0 w-100"
                style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, transparent 100%)', zIndex: 20 }}>
                <div className="d-flex align-items-center gap-3">
                    <button
                        onClick={onClose}
                        className="btn btn-link text-white p-2"
                        style={{ textDecoration: 'none' }}
                    >
                        <ArrowLeft size={32} />
                    </button>
                    <div className="text-white">
                        <h4 className="fw-bold mb-0">{item.Title}</h4>
                        {item.SubCategory && <span className="small text-white-50">{item.SubCategory}</span>}
                    </div>
                </div>
            </div>

            {/* Video Container */}
            <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-black position-relative">
                {fileType === 'video' ? (
                    <video
                        className="w-100 h-100"
                        controls
                        autoPlay
                        src={item.VideoLink}
                        style={{ objectFit: 'contain' }}
                    />
                ) : fileType === 'youtube' ? (
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${getYouTubeId(item.VideoLink)}?autoplay=1&modestbranding=1&rel=0&controls=1`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        style={{ border: 'none', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                    ></iframe>
                ) : (
                    <div className="text-center text-white p-5">
                        <p className="mb-4">재생할 수 없는 형식이거나 오디오 파일입니다.</p>
                        <a href={item.VideoLink} target="_blank" rel="noopener noreferrer" className="btn btn-light px-4 py-2 fw-bold">
                            외부에서 열기
                        </a>
                        <div className="mt-4">
                            <button onClick={onClose} className="btn btn-outline-light">닫기</button>
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default VideoPlayerOverlay;
