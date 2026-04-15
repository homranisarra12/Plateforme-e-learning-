import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { 
    BookOpen, Key, Lightbulb, Star, Target, ShieldCheck, Cpu, ArrowRight, Paperclip, ExternalLink, CheckCircle,
    Book, Shield, Cpu as CpuIcon, Landmark, Info, FileText
} from 'lucide-react';

const CourseView = ({ content, title, summary, onFinish, isRead, sourceUrl }) => {
    const [sections, setSections] = useState([]);
    const observer = useRef(null);

    useEffect(() => {
        if (!content) return;

        // Split content into sections based on # or ## headers
        const rawSections = content.split(/(?=^#{1,2} )/m).filter(s => s.trim().length > 0);
        
        const mappedSections = rawSections.map((section, index) => {
            const lines = section.trim().split('\n');
            const titleLine = lines[0].replace(/^#{1,2} /, '');
            const body = lines.slice(1).join('\n');
            
            // Assign icons based on keywords or index
            let Icon = Book;
            if (titleLine.toLowerCase().includes('sécurité') || titleLine.toLowerCase().includes('conformité')) Icon = Shield;
            else if (titleLine.toLowerCase().includes('technique') || titleLine.toLowerCase().includes('ia')) Icon = CpuIcon;
            else if (titleLine.toLowerCase().includes('banque') || titleLine.toLowerCase().includes('bt')) Icon = Landmark;
            else if (index % 3 === 1) Icon = Info;
            else if (index % 3 === 2) Icon = Target;

            return { id: index, title: titleLine, body, Icon };
        });

        setSections(mappedSections);
    }, [content]);

    useEffect(() => {
        const options = { threshold: 0.1 };
        observer.current = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('slide-in-visible');
                }
            });
        }, options);

        const elements = document.querySelectorAll('.slide-in');
        elements.forEach(el => observer.current.observe(el));

        return () => {
            if (observer.current) observer.current.disconnect();
        };
    }, [sections]);

    const handleDownload = () => {
        if (!sourceUrl) return;
        // The sourceUrl starts with /public/uploads/docs/...
        window.open(`http://localhost:3000${sourceUrl}`, '_blank');
    };

    if (!content) {
        return (
            <div style={errorContainer}>
                <div style={errorCard}>
                    <AlertCircle size={48} color="#ef4444" />
                    <h2 style={errorTitle}>Support de cours indisponible</h2>
                    <p style={errorText}>Le contenu de ce module n'a pas pu être généré ou est vide. Veuillez contacter un administrateur.</p>
                    <button onClick={() => window.location.reload()} style={retryBtn}>Réessayer</button>
                </div>
            </div>
        );
    }

    return (
        <div style={container} className="animate-fade-in">
            {/* Header Fintech Modern */}
            <header style={heroSection}>
                <div style={heroContent}>
                    <div style={badgeRow}>
                        <span style={premiumBadge}><Star size={12} fill="currentColor" /> BT ACADÉMIE</span>
                        <span style={categoryBadge}>FORMATION CONTINUE</span>
                    </div>
                    <h1 style={heroTitle}>{title}</h1>
                    <p style={heroSummary}>{summary || "Module de formation digitale interactif propulsé par l'IA de la Banque de Tunisie."}</p>
                    
                    <div style={heroMeta}>
                        <div style={metaItem}><Target size={16} color="#60a5fa" /> <span>Niveau Expert</span></div>
                        <div style={metaItem}><Cpu size={16} color="#8b5cf6" /> <span style={{color: '#8b5cf6'}}>Analysé par Gemini 1.5</span></div>
                    </div>
                </div>
            </header>

            <div style={bentoGrid}>
                {/* Contenu Principal - Organisation en Sections */}
                <div style={mainPanel}>
                    <div style={panelHeader}>
                        <BookOpen size={22} color="#0056b3" />
                        <h2 style={panelTitle}>SUPPORT DE COURS INTERACTIF</h2>
                    </div>

                    <div style={sectionsContainer}>
                        {sections.map((section, idx) => (
                            <div key={section.id} className="slide-in" style={sectionCard}>
                                <div style={sectionHeader}>
                                    <div style={iconBox}><section.Icon size={24} color="#0056b3" /></div>
                                    <h3 style={sectionTitle}>{section.title}</h3>
                                </div>
                                <div className="prose-ultra" style={markdownArea}>
                                    <ReactMarkdown>{section.body}</ReactMarkdown>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Section Documentation de Référence */}
                    <div style={sourceSection} className="slide-in">
                        <div style={sourceHeader}>
                            <FileText size={22} color="#0056b3" />
                            <h3 style={sourceTitle}>DOCUMENTATION DE RÉFÉRENCE</h3>
                        </div>
                        <div style={sourceCard} className="fintech-card">
                            <div style={sourceInfo}>
                                <div style={pdfIcon}><BookOpen size={24} color="#ef4444" /></div>
                                <div>
                                    <div style={fileName}>Document Original BT</div>
                                    <div style={fileSize}>Accédez à la source brute utilisée pour ce module</div>
                                </div>
                            </div>
                            {sourceUrl ? (
                                <button onClick={handleDownload} className="btn-cta" style={downloadBtn}>
                                    Ouvrir le document original <ExternalLink size={16} />
                                </button>
                            ) : (
                                <span style={noSource}>Aucun document source attaché</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div style={sidebarGrid}>
                    <div style={summaryCard} className="fintech-card">
                        <div style={cardHeader}>
                            <Lightbulb size={20} color="#ff8c00" fill="#ff8c00" />
                            <h3 style={cardTitle}>En bref</h3>
                        </div>
                        <p style={summaryText}>
                            {summary || "Concentrez-vous sur les points clés et les schémas pour valider ce module."}
                        </p>
                    </div>

                    <div style={shortcutsCard} className="fintech-card">
                        <div style={cardHeader}>
                            <Key size={20} color="#0056b3" />
                            <h3 style={cardTitle}>Raccourcis</h3>
                        </div>
                        <div style={kbdGrid}>
                            <div style={kbdRow}><kbd style={kbd}>F1</kbd> <span>Aide IA</span></div>
                            <div style={kbdRow}><kbd style={kbd}>TAB</kbd> <span>Suivant</span></div>
                        </div>
                    </div>

                    <div style={securityCard} className="fintech-card">
                        <div style={cardHeader}>
                            <ShieldCheck size={20} color="#10b981" />
                            <h3 style={{...cardTitle, color: '#065f46'}}>CONFORMITÉ</h3>
                        </div>
                        <p style={securityText}>Contenu validé par le département Qualité BT.</p>
                    </div>
                </div>
            </div>

            {/* Barre d'action finale */}
            <div style={actionZone}>
                {!isRead ? (
                    <button onClick={onFinish} className="btn-cta" style={mainActionBtn}>
                        VALIDER LE MODULE ET CONTINUER
                        <ArrowRight size={22} style={{ marginLeft: '12px' }} />
                    </button>
                ) : (
                    <div style={successState}>
                        <CheckCircle size={24} />
                        <span>MODULE COMPLÉTÉ ET VALIDÉ</span>
                    </div>
                )}
            </div>

            <style>{`
                .slide-in {
                    opacity: 0;
                    transform: translateY(30px);
                    transition: all 0.6s cubic-bezier(0.22, 1, 0.36, 1);
                }
                .slide-in-visible {
                    opacity: 1;
                    transform: translateY(0);
                }
                .prose-ultra p { color: #475569; line-height: 1.8; font-size: 16px; margin-bottom: 20px; }
                .prose-ultra strong { color: #0056b3; font-weight: 800; }
                .prose-ultra ul { list-style: none; padding: 0; margin: 20px 0; display: grid; grid-template-columns: 1fr; gap: 10px; }
                .prose-ultra li { background: #f8fafc; padding: 14px 20px; borderRadius: 12px; border: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; display: flex; align-items: center; gap: 12px; }
                .prose-ultra li::before { content: "→"; color: #ff8c00; font-weight: 900; }
                .btn-cta:hover { filter: brightness(1.1); transform: translateY(-2px); transition: 0.2s; }
            `}</style>
        </div>
    );
};

// --- STYLES ---
const container = { width: '100%', paddingBottom: '120px' };
const heroSection = { background: '#0f172a', borderRadius: '40px', padding: '70px 60px', marginBottom: '40px', color: '#fff', position: 'relative', overflow: 'hidden' };
const heroContent = { position: 'relative', zIndex: 2 };
const badgeRow = { display: 'flex', gap: '12px', marginBottom: '25px' };
const premiumBadge = { background: '#ff8c00', color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '6px' };
const categoryBadge = { background: 'rgba(255,255,255,0.1)', color: '#fff', padding: '6px 14px', borderRadius: '100px', fontSize: '11px', fontWeight: 800, border: '1px solid rgba(255,255,255,0.2)' };
const heroTitle = { fontSize: '48px', fontWeight: 900, margin: '0 0 20px', letterSpacing: '-1.5px', lineHeight: 1.1 };
const heroSummary = { fontSize: '18px', color: '#94a3b8', maxWidth: '650px', lineHeight: 1.6, fontWeight: 500, marginBottom: '30px' };
const heroMeta = { display: 'flex', gap: '25px' };
const metaItem = { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 700 };

const bentoGrid = { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px' };
const mainPanel = { background: '#fff', borderRadius: '32px', padding: '60px', border: '1px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' };
const panelHeader = { display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '40px', borderBottom: '1px solid #f1f5f9', paddingBottom: '25px' };
const panelTitle = { fontSize: '13px', fontWeight: 900, color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', margin: 0 };

const sectionsContainer = { display: 'flex', flexDirection: 'column', gap: '30px' };
const sectionCard = { background: '#fff', borderRadius: '24px', padding: '40px', border: '1px solid #f1f5f9', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' };
const sectionHeader = { display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '25px' };
const iconBox = { width: '50px', height: '50px', background: '#eff6ff', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const sectionTitle = { fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 };
const markdownArea = { color: '#475569' };

const sourceSection = { marginTop: '60px', paddingTop: '40px', borderTop: '1px dashed #e2e8f0' };
const sourceHeader = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '25px' };
const sourceTitle = { fontSize: '13px', fontWeight: 900, color: '#0056b3', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' };
const sourceCard = { borderRadius: '24px', padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0' };
const sourceInfo = { display: 'flex', alignItems: 'center', gap: '20px' };
const pdfIcon = { width: '60px', height: '60px', background: '#fff', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 15px rgba(0,0,0,0.05)' };
const fileName = { fontSize: '16px', fontWeight: 800, color: '#1e293b' };
const fileSize = { fontSize: '13px', color: '#94a3b8', fontWeight: 600, marginTop: '4px' };
const downloadBtn = { padding: '14px 28px', borderRadius: '16px', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px', background: '#0056b3', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 700 };
const noSource = { fontSize: '14px', color: '#94a3b8', fontWeight: 600, fontStyle: 'italic' };

const sidebarGrid = { display: 'flex', flexDirection: 'column', gap: '25px' };
const summaryCard = { padding: '30px', borderRadius: '28px', background: '#fff', border: '1px solid #e2e8f0' };
const shortcutsCard = { padding: '30px', borderRadius: '28px', background: '#fff', border: '1px solid #e2e8f0' };
const securityCard = { padding: '30px', borderRadius: '28px', background: '#f0fdf4', border: '1px solid #dcfce7' };
const cardHeader = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' };
const cardTitle = { fontSize: '12px', fontWeight: 900, color: '#64748b', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' };
const summaryText = { fontSize: '14px', color: '#475569', lineHeight: 1.7, fontWeight: 600 };
const securityText = { fontSize: '13px', color: '#166534', fontWeight: 700 };

const kbdGrid = { display: 'flex', flexDirection: 'column', gap: '15px' };
const kbdRow = { display: 'flex', alignItems: 'center', gap: '15px', fontSize: '13px', color: '#64748b', fontWeight: 700 };
const kbd = { background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '6px 12px', fontSize: '12px', color: '#0056b3', fontWeight: 900, boxShadow: '0 3px 0 #cbd5e1' };

const actionZone = { marginTop: '60px', display: 'flex', justifyContent: 'center' };
const mainActionBtn = { padding: '26px 100px', borderRadius: '26px', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '15px', background: '#ff8c00', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 800, boxShadow: '0 15px 30px rgba(255, 140, 0, 0.25)' };
const successState = { background: '#f0fdf4', color: '#10b981', padding: '26px 60px', borderRadius: '26px', fontWeight: 900, fontSize: '16px', border: '2px solid #10b981', display: 'flex', alignItems: 'center', gap: '15px' };

const errorContainer = { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' };
const errorCard = { textAlign: 'center', background: '#fff', padding: '60px', borderRadius: '32px', border: '1px solid #fee2e2', maxWidth: '500px' };
const errorTitle = { fontSize: '24px', fontWeight: 900, color: '#991b1b', margin: '20px 0 10px' };
const errorText = { color: '#b91c1c', fontWeight: 600, lineHeight: 1.6, marginBottom: '30px' };
const retryBtn = { padding: '12px 30px', borderRadius: '12px', background: '#0056b3', color: '#fff', border: 'none', fontWeight: 800, cursor: 'pointer' };

const AlertCircle = ({ size, color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
);

export default CourseView;
