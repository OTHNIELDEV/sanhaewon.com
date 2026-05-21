import { Globe, MessageSquare, Youtube, Monitor, Mic, ExternalLink } from 'lucide-react';
import '../styles/variables.css';

const Ministry = () => {
  return (
    <div>
      <section className="section" style={{ backgroundColor: 'var(--color-bg-alt)' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>제이합미션 & 미디어 선교</h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--color-text-light)' }}>
            열방을 향한 기도의 집, 그리고 전 세계로 뻗어나가는 말씀의 도구들
          </p>
          <a
            href="http://jhop.tv"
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
            <ExternalLink size={18} /> jhop.tv 방문하기
          </a>
        </div>
      </section >

      <section className="section">
        <div className="container">
          {/* Philosophy */}
          <div style={{ marginBottom: '5rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '2rem', color: 'var(--color-primary)' }}>What is J-HOP?</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--color-text)' }}>
              제이합(J-HOP)은 <strong>Jesus House of Prayer</strong>의 약자로,<br />
              마지막 때에 주님의 재림을 예비하며 열방을 위해 중보하고 말씀을 선포하는 선교 단체입니다.<br />
              물리적인 건물을 넘어, <strong>미디어와 네트워크</strong>를 통해 전 세계에 기도와 말씀의 제단을 쌓습니다.
            </p>
          </div>

          {/* Media Channels Section (Formerly MediaChannel.tsx) */}
          <div style={{ marginBottom: '6rem' }}>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '2rem', textAlign: 'center' }}>미디어 선교 채널</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              {/* YouTube */}
              <a href="#" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} className="channel-card">
                <div style={{
                  padding: '3rem',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  border: '1px solid #eee',
                  transition: 'transform 0.2s'
                }}>
                  <div style={{ color: '#FF0000', marginBottom: '1.5rem' }}>
                    <Youtube size={56} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>YouTube 말씀 채널</h3>
                  <p style={{ color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>
                    주일 설교, 수요 예배, 숏폼 컨텐츠를 시청하세요.
                  </p>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>바로가기 &rarr;</span>
                </div>
              </a>

              {/* jhop.tv */}
              <a href="http://jhop.tv" target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} className="channel-card">
                <div style={{
                  padding: '3rem',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  border: '1px solid #eee',
                  transition: 'transform 0.2s'
                }}>
                  <div style={{ color: '#2C3E50', marginBottom: '1.5rem' }}>
                    <Monitor size={56} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>jhop.tv</h3>
                  <p style={{ color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>
                    인터넷 선교 방송의 역사와 기록을 확인하세요.
                  </p>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>바로가기 &rarr;</span>
                </div>
              </a>

              {/* caleb3927 */}
              <a href="http://caleb3927.org" target="_blank" rel="noopener noreferrer" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} className="channel-card">
                <div style={{
                  padding: '3rem',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  border: '1px solid #eee',
                  transition: 'transform 0.2s'
                }}>
                  <div style={{ color: '#D4AF37', marginBottom: '1.5rem' }}>
                    <Globe size={56} />
                  </div>
                  <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>caleb3927.org</h3>
                  <p style={{ color: 'var(--color-text-light)', marginBottom: '1.5rem' }}>
                    갈렙3927 프로젝트의 비전과 초기 기록들.
                  </p>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>바로가기 &rarr;</span>
                </div>
              </a>
            </div>
          </div>

          {/* Ministry Projects Grid */}
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '2rem', textAlign: 'center' }}>사역 영역 (Ministry Areas)</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
              <div style={{ padding: '2.5rem', border: '1px solid var(--color-bg-alt)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
                <Globe size={36} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Global Network</h3>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  한국, 미국, 일본, 중국 등 전 세계 디아스포라 한인 및 현지인들과 연합하여
                  말씀과 기도의 네트워크를 구축합니다.
                </p>
              </div>

              <div style={{ padding: '2.5rem', border: '1px solid var(--color-bg-alt)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
                <MessageSquare size={36} color="var(--color-secondary)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Translation Ministry</h3>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  이갈렙 주임목사님의 설교를 비롯한 핵심 메시지를 다국어(영어, 중국어, 일어)로 번역하여
                  언어의 장벽 없이 복음을 전파합니다.
                </p>
              </div>

              <div style={{ padding: '2.5rem', border: '1px solid var(--color-bg-alt)', borderRadius: 'var(--radius-md)', backgroundColor: '#fafafa' }}>
                <Mic size={36} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Worship & Prayer</h3>
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  온/오프라인 중보 기도 모임을 주관하며, 마지막 때를 깨우는 예배자를 세웁니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reports */}
      <section className="section" style={{ backgroundColor: '#fff', borderTop: '1px solid #f3f4f6' }}>
        <div className="container">
          <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>사역 리포트 & 기도제목</h2>
          <div style={{ padding: '3rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
            <p style={{ color: 'var(--color-text-muted)' }}>
              현재 업데이트 된 사역 보고가 없습니다.
            </p>
          </div>
        </div>
      </section>
    </div >
  );
};

export default Ministry;
