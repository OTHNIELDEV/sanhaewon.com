import { Bot, Search, ShieldCheck, Zap, ExternalLink } from 'lucide-react';
import '../styles/variables.css';

const CalebAI = () => {
  return (
    <div>
      <section className="section" style={{ backgroundColor: 'var(--color-primary)', color: 'white', textAlign: 'center' }}>
        <div className="container">
          <Bot size={64} style={{ marginBottom: '1.5rem', opacity: 0.9 }} />
          <h1 style={{ fontSize: '3rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>Caleb AI</h1>
          <p style={{ fontSize: '1.2rem', opacity: 0.8, maxWidth: '600px', margin: '0 auto' }}>
            40년 말씀 데이터를 인공지능으로 연결하다.<br />
            기술은 조용히, 목적은 분명히.
          </p>
          <a
            href="http://calebai.org"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '1.5rem',
              padding: '0.8rem 1.5rem',
              backgroundColor: 'white',
              color: 'var(--color-primary)',
              textDecoration: 'none',
              borderRadius: '2rem',
              fontWeight: 600,
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }}
          >
            <ExternalLink size={18} /> calebai.org 방문하기
          </a>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ marginBottom: '4rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>왜 갈렙 AI인가?</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--color-text-light)' }}>
              이갈렙 주임목사님께서 40년간 선포하신 수천 편의 설교는 방대한 영적 자산입니다.<br />
              하지만 사람이 일일이 찾아 듣기에는 물리적인 한계가 있습니다.<br />
              갈렙 AI는 이 방대한 말씀의 바다에서 <strong>성도님에게 꼭 필요한 메시지를 찾아 연결</strong>해주는 도구입니다.
            </p>
          </div>

          {/* AI Sample Image */}
          <div style={{
            marginBottom: '4rem',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <img
              src="/images/caleb_ai_sample.png"
              alt="Caleb AI Demonstration"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <div style={{ padding: '2rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
              <Search size={32} color="var(--color-secondary)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.8rem' }}>정맥 탐색 (Deep Search)</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>단순 키워드를 넘어, 문맥과 의미를 기반으로 관련된 말씀을 정확하게 찾아줍니다.</p>
            </div>
            <div style={{ padding: '2rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
              <Zap size={32} color="var(--color-secondary)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.8rem' }}>주제 연결 (Topic Linking)</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>하나의 주제가 40년의 시간 속에서 어떻게 선포되었는지 흐름을 보여줍니다.</p>
            </div>
            <div style={{ padding: '2rem', backgroundColor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
              <ShieldCheck size={32} color="var(--color-secondary)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.8rem' }}>윤리 원칙 (Ethics)</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>AI가 자의적으로 말씀을 해석하거나 판단하지 않도록, 원문 우선의 원칙을 철저히 지킵니다.</p>
            </div>
          </div>

          <div style={{ marginTop: '4rem', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '1rem' }}>개발 현황</h3>
            <div style={{ display: 'inline-block', padding: '0.5rem 1rem', backgroundColor: '#eee', borderRadius: '2rem', fontSize: '0.9rem', marginBottom: '2rem' }}>
              현재 Beta 테스트 진행 중
            </div>
            <br />
            <button style={{
              padding: '1rem 3rem',
              backgroundColor: 'var(--color-primary)',
              color: 'white',
              fontSize: '1rem',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600
            }}>
              베타 테스터 신청하기
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CalebAI;
