
import '../styles/variables.css';

const Footer = () => {
    return (
        <footer style={{
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-bg)',
            padding: '4rem 0 2rem',
            marginTop: '4rem'
        }}>
            <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                    <div>
                        <h3 style={{ color: 'var(--color-secondary)', marginBottom: '1rem' }}>산해원교회</h3>
                        <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>
                            말씀을 정리하고, 보존하며, 전파하고,<br />
                            사람을 양성하는 사명
                        </p>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--color-white)', marginBottom: '1rem', fontSize: '1rem' }}>사역 및 비전</h4>
                        <ul style={{ opacity: 0.8, fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <li>예수마을 (Jesus Land)</li>
                            <li>갈렙3927 (인터넷 선교)</li>
                            <li>바라크 아카데미</li>
                        </ul>
                    </div>
                    <div>
                        <h4 style={{ color: 'var(--color-white)', marginBottom: '1rem', fontSize: '1rem' }}>연락처</h4>
                        <p style={{ opacity: 0.8, fontSize: '0.9rem' }}>
                            문의: contact@sanhaewon.org
                        </p>
                    </div>
                </div>
                <div style={{
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                    paddingTop: '2rem',
                    textAlign: 'center',
                    fontSize: '0.8rem',
                    opacity: 0.6
                }}>
                    © 2026 Sanhaewon Church. All rights served. <br />
                    Driven by Caleb AI
                </div>
            </div>
        </footer>
    );
};

export default Footer;
