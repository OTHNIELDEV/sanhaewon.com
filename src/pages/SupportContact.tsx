import { Heart, FileText, MapPin, Phone, Mail, Send } from 'lucide-react';
import '../styles/variables.css';

const SupportContact = () => {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            {/* Hero Section */}
            <section className="section" style={{ backgroundColor: 'var(--color-primary)', color: 'white', padding: '4rem 0' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontWeight: 'bold' }}>후원 및 문의</h1>
                    <p style={{ fontSize: '1.2rem', opacity: 0.9 }}>
                        말씀 보존 사역의 동반자가 되어주시고, 언제든 소통해주세요.
                    </p>
                </div>
            </section>

            <section className="section">
                <div className="container" style={{ maxWidth: '1200px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '3rem' }}>

                        {/* Left Column: Support */}
                        <div>
                            <div style={{ marginBottom: '3rem' }}>
                                <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', color: '#111827' }}>
                                    <Heart className="mr-2 text-rose-500" /> 동역하기 (Support)
                                </h2>
                                <p style={{ lineHeight: 1.7, marginBottom: '2rem', color: '#4b5563' }}>
                                    여러분의 후원은 아카이브 구축, 다국어 번역, 그리고 다음 세대 신학생 양성을 위해 투명하게 사용됩니다.
                                </p>

                                <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                                    <div style={{ marginBottom: '2rem' }}>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#374151' }}>정기 후원 (CMS)</h3>
                                        <button style={{
                                            width: '100%',
                                            padding: '1rem',
                                            backgroundColor: 'var(--color-primary)',
                                            color: 'white',
                                            borderRadius: '0.5rem',
                                            border: 'none',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '0.5rem',
                                            transition: 'background 0.2s'
                                        }}
                                            onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4338ca'}
                                            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'var(--color-primary)'}
                                        >
                                            <Heart size={18} /> CMS 후원 신청하기
                                        </button>
                                    </div>

                                    <div>
                                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', color: '#374151' }}>일시 후원 계좌</h3>
                                        <div style={{
                                            padding: '1.5rem',
                                            backgroundColor: '#f3f4f6',
                                            borderRadius: '0.5rem',
                                            textAlign: 'center',
                                            color: '#1f2937',
                                            fontWeight: 500
                                        }}>
                                            <div style={{ marginBottom: '0.5rem', fontSize: '0.9rem', color: '#6b7280' }}>농협은행</div>
                                            <div style={{ fontSize: '1.25rem', letterSpacing: '0.05em' }}>351-1234-5678-90</div>
                                            <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#6b7280' }}>예금주: 산해원교회</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: '#374151' }}>재정 투명성 원칙</h3>
                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                                    <FileText className="text-gray-400 flex-shrink-0" />
                                    <p style={{ color: '#6b7280', fontSize: '0.95rem', lineHeight: 1.6 }}>
                                        산해원교회는 매년 모든 재정 사용 내역을 홈페이지와 주보를 통해 투명하게 공개하며,
                                        외부 회계 감사를 통해 정직성을 검증받습니다.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Contact */}
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', color: '#111827' }}>
                                <Mail className="mr-2 text-indigo-500" /> 문의하기 (Contact)
                            </h2>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
                                <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                                    <Phone className="mx-auto mb-2 text-indigo-500" />
                                    <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>전화문의</div>
                                    <div style={{ fontWeight: 600, color: '#111827' }}>031-123-4567</div>
                                </div>
                                <div style={{ padding: '1.5rem', backgroundColor: 'white', borderRadius: '1rem', border: '1px solid #e5e7eb', textAlign: 'center' }}>
                                    <MapPin className="mx-auto mb-2 text-indigo-500" />
                                    <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>위치</div>
                                    <div style={{ fontWeight: 600, color: '#111827' }}>경기도 성남시 분당구</div>
                                </div>
                            </div>

                            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1.5rem', color: '#374151' }}>온라인 문의</h3>
                                <form style={{ display: 'grid', gap: '1rem' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                        <input type="text" placeholder="이름" style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none' }} />
                                        <input type="text" placeholder="연락처" style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none' }} />
                                    </div>
                                    <input type="email" placeholder="이메일" style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none' }} />
                                    <select style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', color: '#4b5563' }}>
                                        <option>문의 유형 선택</option>
                                        <option>자료 기증 문의</option>
                                        <option>협력/동역 제안</option>
                                        <option>신앙 상담</option>
                                        <option>기타</option>
                                    </select>
                                    <textarea placeholder="내용을 입력해주세요" rows={4} style={{ width: '100%', padding: '0.75rem', border: '1px solid #d1d5db', borderRadius: '0.5rem', outline: 'none', resize: 'vertical' }}></textarea>

                                    <button style={{
                                        padding: '1rem',
                                        backgroundColor: '#1f2937',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '0.5rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        <Send size={18} /> 문의 내용 보내기
                                    </button>
                                </form>
                            </div>
                        </div>

                    </div>
                </div>
            </section>
        </div>
    );
};

export default SupportContact;
