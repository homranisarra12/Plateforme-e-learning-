import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from './AuthContext';
import { 
    ArrowLeft, BookOpen, HelpCircle, Share2, Award, 
    Lightbulb, Eye, Users, FileText, ChevronRight, 
    Maximize2, Minimize2, Laptop, Info
} from 'lucide-react';

const CourseView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token } = useAuth();
    const [data, setData] = useState(null);
    const [activeTab, setActiveTab] = useState('lesson');
    const [userAnswers, setUserAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [fontSize, setFontSize] = useState(16); // Pour le mode lecture

    useEffect(() => {
        axios.get(`http://localhost:3000/api/courses/${id}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setData(res.data));
    }, [id]);

    const handleSelectOption = (quizId, option) => {
        if (showResults) return;
        setUserAnswers({ ...userAnswers, [quizId]: option });
    };

    // Extraction des titres pour la table des matières (Sidebar)
    const tableOfContents = useMemo(() => {
        if (!data?.cours_markdown) return [];
        const lines = data.cours_markdown.split('\n');
        return lines
            .filter(line => line.startsWith('## '))
            .map(line => line.replace('## ', '').trim());
    }, [data]);

    const toggleReadingMode = () => {
        setFontSize(fontSize === 16 ? 20 : 16);
    };

    if (!data) return <div style={loaderStyle}>Chargement de votre formation...</div>;

    // --- COMPOSANTS INTERNES POUR LE RENDU MARKDOWN ---
    const MarkdownComponents = {
        h2: ({children}) => (
            <h2 id={children.toString()} style={h2Style}>
                {children}
            </h2>
        ),
        h3: ({children}) => (
            <h3 style={h3Style}>
                <ChevronRight size={18} color="#0056b3" /> {children}
            </h3>
        ),
        p: ({children}) => <p style={{ marginBottom: '1.5rem', fontSize: `${fontSize}px` }}>{children}</p>,
        li: ({children}) => <li style={{ marginBottom: '0.8rem', fontSize: `${fontSize}px` }}>{children}</li>,
        code: ({children}) => {
            // Détection des touches de clavier (KBD)
            const isKbd = /^[A-Z0-9]+(\s\+\s[A-Z0-9]+)*$/.test(children.toString()) || 
                          ['TAB', 'ENTRÉE', 'ESC', 'F1', 'F2', 'F4', 'F10', 'ALT'].includes(children.toString().toUpperCase());
            
            if (isKbd) return <kbd style={kbdStyle}>{children}</kbd>;
            return <code style={codeStyle}>{children}</code>;
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'Inter, system-ui, sans-serif' }}>
            {/* Header Hero Modernisé */}
            <div style={heroStyle}>
                <div style={{ maxWidth: '1200px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
                    <button onClick={() => navigate('/')} style={backBtnStyle}>
                        <ArrowLeft size={18}/> Retour au catalogue
                    </button>
                    <div style={{ marginTop: '30px' }}>
                        <span style={domaineBadgeStyle}>{data.domaine}</span>
                        <h1 style={titleStyle}>{data.titre}</h1>
                        <div style={heroMetaStyle}>
                            <BookOpen size={18} /> Module de formation BT • Temps estimé : 15 min
                        </div>
                    </div>
                </div>
                <div style={heroGradientOverlay}></div>
            </div>

            {/* Navigation Tabs */}
            <div style={tabsContainerStyle}>
                <div style={tabsWrapperStyle}>
                    <button onClick={() => setActiveTab('lesson')} style={tabBtnStyle(activeTab === 'lesson')}><BookOpen size={18}/> Leçon</button>
                    <button onClick={() => setActiveTab('quiz')} style={tabBtnStyle(activeTab === 'quiz')}><HelpCircle size={18}/> Quiz d'évaluation</button>
                    <button onClick={() => setActiveTab('flashcards')} style={tabBtnStyle(activeTab === 'flashcards')}><Share2 size={18}/> Flashcards</button>
                </div>
            </div>

            <main style={mainLayoutStyle}>
                {activeTab === 'lesson' && (
                    <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
                        
                        {/* Sidebar : Table des matières */}
                        <aside style={sidebarStyle}>
                            <div style={sidebarTitleStyle}>PLAN DU COURS</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                {tableOfContents.map((title, idx) => (
                                    <a key={idx} href={`#${title}`} style={sidebarLinkStyle}>
                                        <div style={dotStyle}></div> {title}
                                    </a>
                                ))}
                            </div>
                            
                            <div style={{ marginTop: '30px', padding: '20px', background: '#eff6ff', borderRadius: '15px' }}>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: '#0056b3', marginBottom: '10px' }}>OUTILS</div>
                                <button onClick={toggleReadingMode} style={toolBtnStyle}>
                                    {fontSize === 16 ? <Maximize2 size={16}/> : <Minimize2 size={16}/>}
                                    {fontSize === 16 ? "Mode Lecture" : "Mode Normal"}
                                </button>
                            </div>
                        </aside>

                        {/* Contenu Principal */}
                        <div style={contentAreaStyle}>
                            {/* Zone Résumé */}
                            <div style={summaryBoxStyle}>
                                <div style={summaryHeaderStyle}>
                                    <Lightbulb color="#0056b3" size={24} />
                                    <span>L'ESSENTIEL À RETENIR</span>
                                </div>
                                <p style={summaryTextStyle}>{data.summary}</p>
                            </div>

                            {/* Corps du cours avec Cards dynamiques */}
                            <div className="course-content" style={markdownWrapperStyle}>
                                <ReactMarkdown components={MarkdownComponents}>
                                    {data.cours_markdown}
                                </ReactMarkdown>
                            </div>

                            {/* Section Spécifique : Vision 360° (Illustratif) */}
                            <div style={visionSectionStyle}>
                                <h2 style={h2Style}>Vision 360° du Portail</h2>
                                <div style={visionGridStyle}>
                                    <div style={visionCardStyle}>
                                        <Eye color="#0056b3" size={32} />
                                        <h4>Consultation</h4>
                                        <p>Vue globale de la situation client en un coup d'œil.</p>
                                    </div>
                                    <div style={visionCardStyle}>
                                        <Users color="#0056b3" size={32} />
                                        <h4>Gestion Relation</h4>
                                        <p>Suivi complet des interactions et engagements.</p>
                                    </div>
                                    <div style={visionCardStyle}>
                                        <FileText color="#0056b3" size={32} />
                                        <h4>Documents</h4>
                                        <p>Accès instantané aux dossiers et contrats numérisés.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'quiz' && (
                    <div style={quizWrapperStyle}>
                        <h2 style={{...h2Style, textAlign: 'center', marginBottom: '40px'}}>Évaluation des connaissances</h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                            {data.quizzes?.map((q, i) => (
                                <div key={i} style={quizCardStyle}>
                                    <div style={quizQuestionHeader}>
                                        <span style={quizBadgeStyle}>Question {i+1}</span>
                                        <div style={{ fontWeight: 800, fontSize: '18px', color: '#1e293b' }}>{q.question}</div>
                                    </div>
                                    <div style={optionsGridStyle}>
                                        {q.options?.map((opt, idx) => {
                                            const isSelected = userAnswers[q.quiz_id] === opt;
                                            const isCorrect = opt === q.bonne_reponse;
                                            let border = isSelected ? '2px solid #0056b3' : '1px solid #e2e8f0';
                                            let bg = isSelected ? '#eff6ff' : '#fff';

                                            if (showResults) {
                                                if (isCorrect) { border = '2px solid #10b981'; bg = '#f0fdf4'; }
                                                else if (isSelected && !isCorrect) { border = '2px solid #ef4444'; bg = '#fef2f2'; }
                                            }

                                            return (
                                                <button
                                                    key={idx}
                                                    onClick={() => handleSelectOption(q.quiz_id, opt)}
                                                    style={{ ...optionBtnStyle, border, background: bg }}
                                                >
                                                    <div style={radioStyle(isSelected, showResults && isCorrect)}></div>
                                                    {opt}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    {showResults && (
                                        <div style={feedbackStyle}>
                                            <Info size={18} />
                                            <div><strong>Explication :</strong> {q.feedback}</div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            {!showResults ? (
                                <button onClick={() => setShowResults(true)} style={primaryActionBtn}>Valider mes réponses</button>
                            ) : (
                                <button onClick={() => {setShowResults(false); setUserAnswers({});}} style={secondaryActionBtn}>Recommencer le test</button>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'flashcards' && (
                    <div style={{ padding: '20px' }}>
                        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                            <h2 style={h2Style}>Mémorisation Rapide</h2>
                            <p style={{ color: '#64748b' }}>Cliquez sur une carte pour révéler la réponse.</p>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '30px' }}>
                            {data.flashcards?.map((f, i) => (
                                <Flashcard key={i} f={f} />
                            ))}
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

// --- SOUS-COMPOSANTS ---
const Flashcard = ({ f }) => {
    const [flipped, setFlipped] = useState(false);
    return (
        <div onClick={() => setFlipped(!flipped)} style={flashcardContainerStyle}>
            <div style={{ ...flashcardInnerStyle, transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                <div style={flashcardFrontStyle}>{f.question}</div>
                <div style={flashcardBackStyle}>{f.reponse}</div>
            </div>
        </div>
    );
};

// --- STYLES (Modernisés BT Académie) ---
const heroStyle = { background: '#0056b3', color: '#fff', padding: '80px 40px 120px', position: 'relative', overflow: 'hidden' };
const heroGradientOverlay = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, rgba(0,0,0,0.2) 0%, transparent 100%)', zIndex: 1 };
const backBtnStyle = { display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff', padding: '10px 20px', borderRadius: '12px', cursor: 'pointer', fontWeight: 700, transition: '0.3s', backdropFilter: 'blur(10px)' };
const domaineBadgeStyle = { background: 'rgba(255,255,255,0.2)', padding: '6px 14px', borderRadius: '30px', fontSize: '11px', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '1px' };
const titleStyle = { fontSize: '42px', fontWeight: 900, marginTop: '15px', maxWidth: '800px', lineHeight: '1.2' };
const heroMetaStyle = { display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px', opacity: 0.8, fontSize: '14px', fontWeight: 600 };

const tabsContainerStyle = { maxWidth: '1000px', margin: '-45px auto 40px', padding: '0 20px', position: 'relative', zIndex: 10 };
const tabsWrapperStyle = { background: '#fff', borderRadius: '24px', padding: '8px', display: 'flex', gap: '10px', boxShadow: '0 15px 35px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' };
const tabBtnStyle = (active) => ({ flex: 1, padding: '16px', border: 'none', borderRadius: '18px', background: active ? '#0056b3' : 'transparent', color: active ? '#fff' : '#64748b', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: '0.3s transform, 0.3s background' });

const mainLayoutStyle = { maxWidth: '1200px', margin: '0 auto', padding: '0 40px 100px' };
const sidebarStyle = { width: '280px', position: 'sticky', top: '40px', background: '#fff', padding: '25px', borderRadius: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 15px rgba(0,0,0,0.02)' };
const sidebarTitleStyle = { fontSize: '11px', fontWeight: 900, color: '#94a3b8', letterSpacing: '1.5px', marginBottom: '20px' };
const sidebarLinkStyle = { display: 'flex', alignItems: 'center', gap: '12px', color: '#475569', textDecoration: 'none', fontSize: '14px', fontWeight: 700, padding: '10px 0', transition: '0.2s', borderBottom: '1px solid #f1f5f9' };
const dotStyle = { width: '6px', height: '6px', background: '#0056b3', borderRadius: '50%' };
const toolBtnStyle = { width: '100%', padding: '12px', background: '#fff', border: '1px solid #0056b3', color: '#0056b3', borderRadius: '12px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' };

const contentAreaStyle = { flex: 1, display: 'flex', flexDirection: 'column', gap: '40px' };
const summaryBoxStyle = { background: '#eff6ff', borderRadius: '24px', padding: '30px', border: '1px solid #bfdbfe', position: 'relative' };
const summaryHeaderStyle = { display: 'flex', alignItems: 'center', gap: '12px', fontWeight: 900, color: '#0056b3', fontSize: '14px', marginBottom: '15px' };
const summaryTextStyle = { margin: 0, fontSize: '16px', color: '#1e40af', lineHeight: 1.6, fontWeight: 500 };

const markdownWrapperStyle = { background: '#fff', borderRadius: '30px', padding: '50px', boxShadow: '0 4px 20px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0', color: '#334155', lineHeight: 1.8 };
const h2Style = { color: '#1e293b', fontSize: '24px', fontWeight: 900, marginTop: '40px', marginBottom: '20px', paddingBottom: '10px', borderBottom: '3px solid #0056b3', display: 'inline-block' };
const h3Style = { color: '#0056b3', fontSize: '18px', fontWeight: 800, marginTop: '30px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' };
const kbdStyle = { background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '2px 8px', fontSize: '13px', fontWeight: 800, color: '#475569', boxShadow: '0 2px 0 #cbd5e1', margin: '0 4px' };
const codeStyle = { background: '#f8fafc', padding: '2px 6px', borderRadius: '6px', color: '#e11d48', fontWeight: 600, fontSize: '14px' };

const visionSectionStyle = { background: '#fff', borderRadius: '30px', padding: '40px', border: '1px solid #e2e8f0' };
const visionGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '20px' };
const visionCardStyle = { textAlign: 'center', padding: '25px', background: '#f8fafc', borderRadius: '20px', transition: '0.3s transform' };

const quizWrapperStyle = { maxWidth: '800px', margin: '0 auto' };
const quizCardStyle = { background: '#fff', borderRadius: '24px', padding: '35px', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px rgba(0,0,0,0.03)', marginBottom: '30px' };
const quizQuestionHeader = { display: 'flex', flexDirection: 'column', gap: '5px', marginBottom: '20px' };
const quizBadgeStyle = { background: '#eff6ff', color: '#0056b3', padding: '4px 12px', borderRadius: '30px', fontSize: '11px', fontWeight: 900, width: 'fit-content' };
const optionsGridStyle = { display: 'grid', gridTemplateColumns: '1fr', gap: '15px', marginTop: '25px' };
const optionBtnStyle = { padding: '18px 25px', borderRadius: '16px', border: '1px solid #e2e8f0', background: '#fff', textAlign: 'left', cursor: 'pointer', fontWeight: 700, fontSize: '15px', transition: '0.2s', display: 'flex', alignItems: 'center', gap: '15px' };
const radioStyle = (selected, correct) => ({ width: '20px', height: '20px', borderRadius: '50%', border: '2px solid #cbd5e1', background: selected ? '#0056b3' : (correct ? '#10b981' : 'transparent'), display: 'flex', alignItems: 'center', justifyContent: 'center' });
const feedbackStyle = { marginTop: '25px', padding: '20px', background: '#f0f9ff', borderRadius: '15px', color: '#0369a1', fontSize: '14px', borderLeft: '4px solid #0056b3', display: 'flex', gap: '12px' };
const primaryActionBtn = { width: '100%', padding: '20px', background: 'linear-gradient(135deg, #0056b3 0%, #003d7a 100%)', color: '#fff', border: 'none', borderRadius: '18px', fontWeight: 800, fontSize: '16px', cursor: 'pointer', boxShadow: '0 10px 20px rgba(0,86,179,0.2)' };
const secondaryActionBtn = { ...primaryActionBtn, background: '#fff', color: '#0056b3', border: '2px solid #0056b3', boxShadow: 'none' };

const flashcardContainerStyle = { height: '250px', perspective: '1000px', cursor: 'pointer' };
const flashcardInnerStyle = { position: 'relative', width: '100%', height: '100%', textAlign: 'center', transition: 'transform 0.6s', transformStyle: 'preserve-3d', borderRadius: '24px' };
const flashcardSideStyle = { position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '30px', boxShadow: '0 15px 35px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' };
const flashcardFrontStyle = { ...flashcardSideStyle, background: '#fff', color: '#0056b3', fontWeight: 900, fontSize: '20px' };
const flashcardBackStyle = { ...flashcardSideStyle, background: '#0056b3', color: '#fff', transform: 'rotateY(180deg)', fontWeight: 600, fontSize: '16px', lineHeight: 1.6 };

const loaderStyle = { padding: '100px', textAlign: 'center', fontSize: '20px', fontWeight: 800, color: '#0056b3' };

export default CourseView;
