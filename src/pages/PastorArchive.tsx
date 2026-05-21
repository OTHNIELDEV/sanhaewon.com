import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

import '../styles/variables.css';



const PastorArchive = () => {
  const [showPdf, setShowPdf] = useState(false);

  return (
    <div>
      <section className="section" style={{ backgroundColor: 'var(--color-bg-alt)' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: 'center' }}
          >
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>이갈렙 주임목사 40년 사역 아카이브</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-text-light)' }}>
              1980년부터 2000년대까지, 오직 말씀만을 붙들고 걸어온 길
            </p>
          </motion.div>
        </div>
      </section>

      {/* History Grid (Moved from Introduction) */}
      <section className="section" style={{ backgroundColor: '#fff' }}>
        <div className="container">
          <h2 style={{ fontSize: '2rem', marginBottom: '3rem', textAlign: 'center' }}>산해원교회 40년의 발자취</h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
            {/* 1980 - Foundation */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/1980.png" alt="1980 Foundation" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>1980: 개척과 소명</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                이갈렙 주임목사는 1980년, 하나님의 강권적인 부르심으로 산해원교회를 개척했습니다.
                화려한 시작이 아닌, 오직 말씀 하나만을 의지한 광야의 시작이었습니다.
              </p>
            </div>

            {/* 1981 - Trial */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/1981.png" alt="1981 Fire Trial" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-secondary)' }}>1981: 시련과 연단</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                개척 1년 만에 닥친 화재 사건으로 모든 것을 잃었으나, 이는 교회가 건물이 아닌
                '말씀을 가진 자들의 모임'임을 깨닫게 하신 섭리였습니다.
              </p>
            </div>

            {/* 1984~1998 - Expansion */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/1990.png" alt="1990 Mission Expansion" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>1984-1998: 고난과 확장</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                끊임없는 환경적 고난 속에서도 북미, 일본, 남미로 선교의 지경을 넓혔으며,
                중국 선교와 교육·음악 사역을 통해 다음 세대를 위한 토양을 기경했습니다.
              </p>
            </div>

            {/* 2000 - Digital Mission */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/2000.png" alt="2000 Digital Mission" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-secondary)' }}>2000: 디지털 선교의 선구</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                인터넷이 태동하던 시기, '갈렙3927' 프로젝트를 시작하여
                시공간을 초월한 말씀 사역의 새로운 장을 열었습니다.
              </p>
            </div>

            {/* 2010s - J-HOP & YouTube */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/jhop.png" alt="J-HOP Media Mission" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>2010s: 미디어 선교 확장</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                유튜브와 제이합(J-HOP) 미션 채널을 개설하여,
                전 세계 어디서든 말씀을 접할 수 있는 '보이지 않는 성전'을 구축했습니다.
              </p>
            </div>

            {/* 2024 - Barak Academy */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/barak.png" alt="Barak Academy" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-secondary)' }}>2024: 바라크 아카데미</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                다음 세대 목회자와 평신도 리더들을 양성하기 위해
                말씀 중심의 제자 훈련 기관인 바라크 아카데미를 설립했습니다.
              </p>
            </div>

            {/* Future - Caleb AI */}
            <div>
              <div style={{ aspectRatio: '4/3', overflow: 'hidden', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <img src="/images/history/caleb.png" alt="Caleb AI" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }} />
              </div>
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Future: 갈렙 AI</h3>
              <p style={{ lineHeight: 1.7, color: 'var(--color-text)' }}>
                인공지능 기술을 통해 방대한 설교 데이터를 체계화하고,
                개인 맞춤형 말씀 큐레이션을 제공하는 미래형 선교 도구를 개발하고 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Special Exhibition Link */}
      <section className="section" style={{ backgroundColor: 'var(--color-primary)', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>20년 발자취 특별관</h2>
          <p style={{ opacity: 0.8, marginBottom: '2rem' }}>
            사진과 문서로 보는 산해원교회의 역사적 기록들
          </p>
          <button
            onClick={() => setShowPdf(true)}
            style={{
              padding: '1rem 2.5rem',
              backgroundColor: 'transparent',
              border: '1px solid white',
              color: 'white',
              fontSize: '1rem',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              transition: 'background 0.3s'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            전시관 입장하기 (PDF 뷰어)
          </button>
        </div>
      </section>

      {/* Featured Video: Covenant Women */}
      <section className="section" style={{ backgroundColor: '#1a1a1a', color: '#fff' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center', color: '#fff' }}>
              언약을 이루어낸 땅끝의 여인들
            </h2>
            <div style={{
              position: 'relative',
              paddingBottom: '56.25%', /* 16:9 */
              height: 0,
              overflow: 'hidden',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}>
              <iframe
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                src="https://www.youtube.com/embed/Rbv-2XgDtzE?autoplay=1&mute=0"
                title="언약을 이루어낸 땅끝의 여인들"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PDF Viewer Modal */}
      <AnimatePresence>
        {showPdf && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.9)',
              zIndex: 2000,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem'
            }}
          >
            {/* Close Button */}
            <button
              onClick={() => setShowPdf(false)}
              style={{
                position: 'absolute',
                top: '2rem',
                right: '2rem',
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                zIndex: 2100
              }}
            >
              <X size={48} />
            </button>

            {/* PDF Frame */}
            <div style={{ width: '100%', height: '100%', maxWidth: '1200px', backgroundColor: 'white' }}>
              <iframe
                src="/history_20y.pdf#toolbar=0" // toolbar=0 attempts to hide default controls, browser dependent
                width="100%"
                height="100%"
                style={{ border: 'none' }}
                title="산해원교회 20년 역사"
              >
              </iframe>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PastorArchive;
