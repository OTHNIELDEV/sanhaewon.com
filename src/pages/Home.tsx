import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Archive, Radio, BookOpen, Users } from 'lucide-react';
import '../styles/variables.css';

const Home = () => {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const stagger = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        height: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        background: 'linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.2)), url("/images/hero_mountain_sea_field.png") center/cover',
        color: 'white'
      }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: 300,
              letterSpacing: '0.2em',
              marginBottom: '1rem',
              color: 'rgba(255, 255, 255, 0.9)'
            }}>
              SANHAEWON CHURCH
            </h2>
            <h1 style={{
              fontSize: '3rem',
              marginBottom: '2rem',
              textShadow: '0 4px 12px rgba(0,0,0,0.3)',
              fontFamily: 'var(--font-main)',
              lineHeight: 1.4,
              color: 'var(--color-white)'
            }}>
              <span style={{ fontWeight: 700 }}>산과 바다와 들</span> 곧 온누리에 보내는<br />
              하나님의 메시지
            </h1>
            <p style={{
              fontSize: '1.2rem',
              maxWidth: '600px',
              margin: '0 auto',
              opacity: 0.9,
              fontWeight: 400,
              textShadow: '0 2px 4px rgba(0,0,0,0.3)'
            }}>
              오직 말씀 유산의 <strong>정리</strong>, <strong>보존</strong>과 세계 <strong>전파</strong>,<br />
              그리고 다음 세대 <strong>양성</strong>을 위해 존재합니다.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="section" style={{ backgroundColor: 'var(--color-bg)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 4rem' }}>
            <h2 style={{ fontSize: '2rem', marginBottom: '1.5rem', color: 'var(--color-primary)' }}>
              산해원교회의 4대 사명
            </h2>
            <p style={{ color: 'var(--color-text-light)' }}>
              이갈렙 주임목사의 40년 영적 유산을 이어받아, <br />
              건물이 아닌 말씀의 생태계를 건축합니다.
            </p>
          </div>

          <motion.div
            variants={stagger}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem'
            }}
          >
            {[
              {
                icon: <Archive size={32} />,
                title: '정리 (Archive)',
                desc: '40년 목회 여정과 설교를 체계적으로 정리하여 영적 자산으로 만듭니다.',
                link: '/pastor-archive'
              },
              {
                icon: <BookOpen size={32} />,
                title: '보존 (Preservation)',
                desc: '변질되지 않는 말씀의 원형을 디지털 기술로 영구히 보존합니다.',
                link: '/sermon-archive'
              },
              {
                icon: <Radio size={32} />,
                title: '전파 (Broadcast)',
                desc: '시공간을 초월하여 전 세계 어디든 말씀을 송출합니다.',
                link: '/ministry'
              },
              {
                icon: <Users size={32} />,
                title: '양성 (Discipleship)',
                desc: '바라크 아카데미를 통해 말씀을 배우고 가르칠 다음 세대를 세웁니다.',
                link: '/academy'
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                variants={fadeInUp}
                style={{
                  padding: '2rem',
                  backgroundColor: 'white',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-md)',
                  textAlign: 'center',
                  transition: 'transform 0.3s ease'
                }}
                whileHover={{ y: -5 }}
              >
                <div style={{ color: 'var(--color-secondary)', marginBottom: '1rem', display: 'flex', justifyContent: 'center' }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>{item.title}</h3>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-text-light)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                  {item.desc}
                </p>
                <Link to={item.link} style={{
                  textDecoration: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  borderBottom: '1px solid var(--color-secondary)'
                }}>
                  자세히 보기
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="section" style={{ backgroundColor: 'var(--color-primary)', color: 'white' }}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '4rem', alignItems: 'center' }}>
          <div>
            <span style={{ color: 'var(--color-secondary)', fontWeight: 600, letterSpacing: '0.1em' }}>FEATURED</span>
            <h2 style={{ color: 'white', marginTop: '0.5rem', marginBottom: '1.5rem' }}>갈렙 AI (Beta)</h2>
            <p style={{ opacity: 0.8, marginBottom: '2rem', lineHeight: 1.8 }}>
              40년 동안 선포된 수천 편의 설교 데이터 속에서 <br />
              나에게 필요한 말씀을 찾아보세요. <br />
              인공지능 기술이 당신의 영적 탐구를 돕습니다.
            </p>
            <Link to="/caleb-ai" style={{
              display: 'inline-block',
              padding: '0.8rem 2rem',
              backgroundColor: 'var(--color-secondary)',
              color: 'white',
              borderRadius: 'var(--radius-sm)',
              fontWeight: 600
            }}>
              체험하기
            </Link>
          </div>
          {/* Placeholder for AI Visual */}
          <div style={{
            height: '300px',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
            border: '1px solid rgba(255,255,255,0.2)'
          }}>
            <img
              src="/images/caleb_ai_sample.png"
              alt="Caleb AI Interface"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
