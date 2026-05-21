import { Book, Video, UserCheck, ExternalLink } from 'lucide-react';
import '../styles/variables.css';

const Academy = () => {
  return (
    <div>
      <section className="section" style={{ backgroundColor: 'var(--color-bg-alt)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>바라크 아카데미</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-text-light)' }}>
            말씀 유산을 배움의 체계로, 말씀을 배우는 교회 밖 학교
          </p>
          <a
            href="http://barak.ac"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '1.5rem',
              padding: '0.8rem 1.5rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '2rem',
              fontWeight: 600,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }}
          >
            <ExternalLink size={18} /> barak.ac 방문하기
          </a>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '3rem' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>설립 취지</h2>
              <p style={{ lineHeight: 1.7, marginBottom: '1.5rem' }}>
                바라크(Barak)는 히브리어로 '축복하다', '무릎 꿇다'라는 뜻을 지니고 있습니다.
                바라크 아카데미는 이갈렙 주임목사님의 방대한 설교 유산을 체계적으로 정리하여,
                목회자, 신학생, 그리고 평신도 지도자들이 깊이 있는 말씀을 연구하고 배울 수 있도록 돕는 교육 기관입니다.
              </p>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCheck size={20} color="var(--color-secondary)" />
                  <span>목회자 재교육 과정</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCheck size={20} color="var(--color-secondary)" />
                  <span>평신도 리더십 훈련</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <UserCheck size={20} color="var(--color-secondary)" />
                  <span>다음 세대 말씀 학교</span>
                </li>
              </ul>
            </div>

            {/* Courses Preview */}
            <div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--color-bg-alt)', paddingBottom: '0.5rem' }}>개설 강좌</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ backgroundColor: 'var(--color-bg-alt)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                    <Book size={24} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>이갈렙 주임목사 설교 탐구 (기초)</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>산해원교회의 40년 설교의 핵심 주제를 개괄적으로 살펴봅니다.</p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <div style={{ backgroundColor: 'var(--color-bg-alt)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                    <Video size={24} color="var(--color-primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1.1rem', marginBottom: '0.3rem' }}>주제별 말씀 깊이 읽기</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>고난, 사명, 제자도를 주제로 한 심화 강의 과정입니다.</p>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>수강 안내</h4>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)', marginBottom: '1rem' }}>
                  모든 강의는 온라인으로 제공되며, 교재(PDF)가 함께 제공됩니다.
                </p>
                <button style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: 'var(--color-primary)',
                  color: 'white',
                  fontSize: '0.9rem',
                  borderRadius: 'var(--radius-sm)'
                }}>
                  수강 신청 문의
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Academy;
