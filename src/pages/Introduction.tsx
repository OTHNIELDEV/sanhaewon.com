import { motion } from 'framer-motion';
import '../styles/variables.css';

const Introduction = () => {
  return (
    <div>
      {/* Header */}
      <section className="section" style={{ backgroundColor: 'var(--color-bg-alt)', paddingBottom: '2rem' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>산해원교회 소개</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-text-light)' }}>
              말씀 유산의 관리자로서의 소명
            </p>
          </motion.div>
        </div>
      </section>

      {/* Identity */}
      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '4rem' }}>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>교회 정체성</h2>
              <blockquote style={{
                borderLeft: '4px solid var(--color-secondary)',
                paddingLeft: '1.5rem',
                marginBottom: '1.5rem',
                fontSize: '1.1rem',
                fontStyle: 'italic',
                color: 'var(--color-primary)'
              }}>
                “성도 없는 교회, 선교를 위한 교회”
              </blockquote>
              <p style={{ marginBottom: '1rem', color: 'var(--color-text-light)' }}>
                산해원교회는 일반적인 목회(성도 양육, 친교)를 위한 교회가 아닙니다.
                우리는 하나님께서 주신 40년의 말씀 유산을 <strong>정리</strong>하고
                <strong>보존</strong>하여 전 세계에 <strong>전파</strong>하며,
                이 말씀을 따르는 다음 세대를 <strong>양성</strong>하는 특수 선교 목적형 교회입니다.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ backgroundColor: 'var(--color-bg-alt)', padding: '2rem', borderRadius: 'var(--radius-md)' }}
            >
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>존재 목적</h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>01</span>
                  <span>이갈렙 주임목사님의 영적 유산 계승</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>02</span>
                  <span>디지털 아카이브 구축 및 관리</span>
                </li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <span style={{ color: 'var(--color-secondary)', fontWeight: 'bold' }}>03</span>
                  <span>지리적 한계를 넘는 인터넷 선교</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Introduction Video */}
      <section className="section" style={{ backgroundColor: '#1a1a1a', color: '#fff' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            style={{
              position: 'relative',
              paddingBottom: '56.25%', /* 16:9 Aspect Ratio */
              height: 0,
              overflow: 'hidden',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <iframe
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
              src="https://www.youtube.com/embed/7gAdW6zn3do?autoplay=1&mute=0&start=7"
              title="Introduction Video"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </motion.div>
        </div>
      </section>

      {/* Pastor */}
      <section className="section" style={{ backgroundColor: '#fff' }}>
        <div className="container">
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>담임목사 이윤주</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <p>
                이윤주 목사는 이갈렙 주임목사님의 영적 계승자로서,
                단순히 교회의 규모를 키우는 것이 아니라
                하나님께서 맡겨주신 귀한 말씀의 유산을 올바르게 관리하고
                세상에 흘려보내는 <strong>‘청지기(Steward)’</strong>로서의 사명을 감당하고 있습니다.
              </p>
              <p>
                “우리의 사명은 건물을 짓는 것이 아니라,
                말씀이 살아 숨 쉬는 생태계를 짓는 것입니다.”
              </p>

              <div style={{ marginTop: '2rem', padding: '1.5rem', border: '1px solid var(--color-accent)', borderRadius: 'var(--radius-sm)' }}>
                <h4 style={{ marginBottom: '1rem', color: 'var(--color-primary)' }}>주요 사역 방향</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div>
                    <strong>Archive</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>설교 및 사역 자료의 디지털화</p>
                  </div>
                  <div>
                    <strong>Preservation</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>원형 그대로의 말씀 보존</p>
                  </div>
                  <div>
                    <strong>Broadcast</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>유튜브 및 미디어 선교</p>
                  </div>
                  <div>
                    <strong>Academy</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--color-text-light)' }}>말씀 중심의 제자 훈련</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Introduction;
