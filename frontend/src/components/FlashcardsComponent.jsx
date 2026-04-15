import React, { useState } from 'react';
import { HelpCircle, ChevronLeft, ChevronRight, Zap, RefreshCcw, CheckCircle } from 'lucide-react';

const FlashcardsComponent = ({ flashcards, onFinish }) => {
    const [fi, setFi] = useState(0);
    const [flipped, setFlipped] = useState(false);
    
    if (!flashcards || flashcards.length === 0) {
        return <div style={emptyState}>Aucune flashcard pour ce module.</div>;
    }

    const current = flashcards[fi];

    const next = () => {
        if (fi < flashcards.length - 1) {
            setFi(fi + 1);
            setFlipped(false);
        } else {
            onFinish();
        }
    };

    const prev = () => {
        if (fi > 0) {
            setFi(fi - 1);
            setFlipped(false);
        }
    };

    return (
        <div style={container}>
            {/* Header avec progression colorée */}
            <div style={progressHeader}>
                <div style={headerText}>
                    <span style={stepBadge}>Étape 2/3</span>
                    <h2 style={headerTitle}>Révision Flashcards</h2>
                </div>
                <div style={progressBarContainer}>
                    <div style={{ ...progressBar, width: `${((fi + 1) / flashcards.length) * 100}%` }}></div>
                </div>
                <div style={counterText}>{fi + 1} sur {flashcards.length} cartes</div>
            </div>

            {/* Zone de la carte avec animation 3D améliorée */}
            <div style={cardScene} onClick={() => setFlipped(!flipped)}>
                <div style={{ ...cardInner, transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}>
                    
                    {/* RECTO : QUESTION (Bleu Électrique) */}
                    <div style={cardFront}>
                        <div style={iconBox}><HelpCircle size={32} color="#0056b3" /></div>
                        <div style={cardLabel}>QUESTION</div>
                        <p style={questionText}>{current.question || current.recto || current.front}</p>
                        <div style={hintBox}>
                            <RefreshCcw size={14} /> Cliquez pour retourner
                        </div>
                    </div>

                    {/* VERSO : RÉPONSE (Blanc Pur) */}
                    <div style={cardBack}>
                        <div style={{...iconBox, background: '#0056b3'}}><CheckCircle size={32} color="#fff" /></div>
                        <div style={{...cardLabel, color: '#94a3b8'}}>RÉPONSE</div>
                        <p style={answerText}>{current.reponse || current.verso || current.back}</p>
                        <div style={{...hintBox, color: '#cbd5e1'}}>
                            Cliquez pour revenir à la question
                        </div>
                    </div>

                </div>
            </div>

            {/* Navigation Buttons avec Peps */}
            <div style={navRow}>
                <button onClick={prev} disabled={fi === 0} style={sideBtn(fi === 0)}>
                    <ChevronLeft size={24} />
                </button>
                
                <button onClick={next} className="glow-btn" style={mainActionBtn}>
                    {fi === flashcards.length - 1 ? "PASSER AU QUIZ" : "CARTE SUIVANTE"} 
                    <ChevronRight size={20} style={{ marginLeft: '10px' }} />
                </button>
            </div>

            <style>{`
                @keyframes bounceIn {
                    0% { transform: scale(0.9); opacity: 0; }
                    60% { transform: scale(1.02); }
                    100% { transform: scale(1); opacity: 1; }
                }
                .glow-btn:hover {
                    box-shadow: 0 0 20px rgba(0, 86, 179, 0.4);
                    transform: translateY(-2px);
                }
            `}</style>
        </div>
    );
};

// --- STYLES ---

const container = { width: '100%', maxWidth: '700px', margin: '0 auto', animation: 'bounceIn 0.5s ease-out' };

const progressHeader = { marginBottom: '40px', textAlign: 'center' };
const headerText = { marginBottom: '15px' };
const stepBadge = { background: '#eff6ff', color: '#0056b3', padding: '5px 12px', borderRadius: '100px', fontSize: '11px', fontWeight: 900, marginBottom: '8px', display: 'inline-block' };
const headerTitle = { fontSize: '28px', fontWeight: 900, color: '#1e293b', margin: 0 };

const progressBarContainer = { width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '5px', overflow: 'hidden', margin: '15px 0' };
const progressBar = { height: '100%', background: 'linear-gradient(90deg, #0056b3, #60a5fa)', transition: 'width 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)', borderRadius: '5px' };
const counterText = { fontSize: '13px', fontWeight: 700, color: '#94a3b8' };

const cardScene = { width: '100%', height: '400px', perspective: '1200px', cursor: 'pointer' };
const cardInner = { position: 'relative', width: '100%', height: '100%', transition: 'transform 0.7s cubic-bezier(0.4, 0, 0.2, 1)', transformStyle: 'preserve-3d' };

const cardBase = { position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', borderRadius: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '50px', boxShadow: '0 25px 50px -12px rgba(0, 56, 179, 0.15)' };

const cardFront = { ...cardBase, background: '#fff', border: '2px solid #eff6ff' };
const cardBack = { ...cardBase, background: '#fff', border: '2px solid #f1f5f9', transform: 'rotateY(180deg)' };

const iconBox = { width: '64px', height: '64px', background: '#f8fafc', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' };
const cardLabel = { fontSize: '12px', fontWeight: 900, color: '#0056b3', letterSpacing: '2px', marginBottom: '15px' };

const questionText = { fontSize: '24px', fontWeight: 800, color: '#1e293b', lineHeight: 1.4, textAlign: 'center' };
const answerText = { fontSize: '22px', fontWeight: 600, color: '#334155', lineHeight: 1.5, textAlign: 'center' };

const hintBox = { position: 'absolute', bottom: '30px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#94a3b8', fontWeight: 600 };

const navRow = { display: 'flex', gap: '20px', marginTop: '40px', width: '100%' };
const sideBtn = (disabled) => ({ width: '70px', height: '70px', borderRadius: '24px', border: '1px solid #e2e8f0', background: '#fff', cursor: disabled ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: disabled ? '#cbd5e1' : '#0056b3', transition: '0.2s' });
const mainActionBtn = { flex: 1, height: '70px', borderRadius: '24px', background: '#0056b3', color: '#fff', border: 'none', fontWeight: 900, fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: '0.3s' };

const emptyState = { padding: '60px', textAlign: 'center', color: '#94a3b8', background: '#fff', borderRadius: '32px', border: '1px solid #e2e8f0' };

export default FlashcardsComponent;
