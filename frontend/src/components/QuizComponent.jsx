import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Trophy, Zap, Star, LayoutDashboard, BarChart3, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const QuizComponent = ({ quizzes, courseId, onComplete }) => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [currentQi, setCurrentQi] = useState(0);
    const [userAnswers, setUserAnswers] = useState({});
    const [validated, setValidated] = useState(false);
    const [score, setScore] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const selectOption = (opt) => {
        if (validated || loading) return;
        setUserAnswers({ ...userAnswers, [currentQi]: opt });
    };

    const handleValidate = async () => {
        setLoading(true);
        setError(null);
        
        try {
            let correct = 0;
            quizzes.forEach((q, idx) => {
                if (userAnswers[idx] === q.bonne_reponse) correct++;
            });
            const finalScore = Math.round((correct / quizzes.length) * 100);
            
            // Persistence Backend
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.post('http://localhost:3000/api/quiz/submit', {
                course_id: courseId,
                score: finalScore
            }, config);

            setScore(finalScore);
            setValidated(true);

            if (finalScore >= 70) {
                confetti({
                    particleCount: 200,
                    spread: 100,
                    origin: { y: 0.6 },
                    colors: ['#0056b3', '#60a5fa', '#ffffff', '#fbbf24']
                });
            }
        } catch (err) {
            console.error("Erreur validation quiz:", err);
            setError("Une erreur est survenue lors de l'enregistrement de vos résultats.");
        } finally {
            setLoading(false);
        }
    };

    const currentQuiz = quizzes[currentQi];

    if (loading) {
        return (
            <div style={resultWrapper}>
                <div style={resultCard}>
                    <div style={loaderContainer}>
                        <Loader2 size={60} className="spinner-icon" color="#0056b3" />
                        <h2 style={loadingTitle}>Analyse de vos résultats...</h2>
                        <p style={resultSubtitle}>Nous mettons à jour votre profil BT Académie.</p>
                    </div>
                </div>
                <style>{`
                    .spinner-icon { animation: spin 1s linear infinite; }
                    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                `}</style>
            </div>
        );
    }

    if (validated) {
        return (
            <div style={resultWrapper}>
                <div style={resultCard}>
                    <div style={scoreBadgeWrapper}>
                        <div style={scoreBadge(score >= 70)}>
                            {score >= 70 ? <Trophy size={60} /> : <Zap size={60} />}
                        </div>
                    </div>
                    <h2 style={resultTitle}>{score >= 70 ? "MASTER BT ACQUIS !" : "CONTINUEZ L'EFFORT"}</h2>
                    <p style={resultSubtitle}>{score >= 70 ? "Vous avez prouvé votre expertise." : "Il vous manque quelques points pour valider."}</p>
                    
                    <div style={scoreBox}>
                        <div style={scoreCircle}>
                            <span style={scoreLarge}>{score}</span>
                            <span style={scoreSmall}>%</span>
                        </div>
                    </div>

                    <p style={resultDesc}>
                        {score >= 70 
                            ? "Vos compétences ont été enregistrées avec succès. Votre progression est maintenant à 100% pour ce module."
                            : "Le seuil de validation est de 70%. Vos résultats ont été enregistrés, mais nous vous conseillons de revoir le module."}
                    </p>

                    <div style={actionRow}>
                        <button onClick={() => navigate('/dashboard')} style={dashboardBtn}>
                            <LayoutDashboard size={20} /> DASHBOARD
                        </button>
                        
                        {score < 70 ? (
                            <button onClick={() => {setValidated(false); setUserAnswers({}); setCurrentQi(0);}} style={retryBtn}>
                                <RefreshCw size={20} /> RÉESSAYER
                            </button>
                        ) : (
                            <button onClick={() => navigate('/user-dashboard')} style={statsBtn}>
                                <BarChart3 size={20} /> MES STATS
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={quizWrapper}>
            {error && (
                <div style={errorBanner}>
                    <AlertCircle size={20} /> {error}
                </div>
            )}
            
            {/* Header avec Stepper Visuel */}
            <div style={quizHeader}>
                <div style={headerInfo}>
                    <span style={stepIndicator}>ÉTAPE 3/3</span>
                    <h2 style={quizTitle}>Validation Finale</h2>
                </div>
                <div style={progressContainer}>
                    <div style={progressBarBg}>
                        <div style={{ ...progressBarFill, width: `${((currentQi + 1) / quizzes.length) * 100}%` }}></div>
                    </div>
                    <span style={progressText}>{currentQi + 1} / {quizzes.length}</span>
                </div>
            </div>

            {/* Carte de Question */}
            <div style={questionCard}>
                <div style={qBadge}>QUESTION {currentQi + 1}</div>
                <h3 style={questionText}>{currentQuiz.question}</h3>
                
                <div style={optionsList}>
                    {(typeof currentQuiz.options === 'string' ? JSON.parse(currentQuiz.options) : currentQuiz.options).map((opt, i) => {
                        const isSelected = userAnswers[currentQi] === opt;
                        return (
                            <button 
                                key={i} 
                                onClick={() => selectOption(opt)}
                                style={optionBtn(isSelected)}
                            >
                                <div style={optionCircle(isSelected)}>{String.fromCharCode(65 + i)}</div>
                                <span style={optionLabel}>{opt}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Navigation du Quiz */}
            <div style={navFooter}>
                <button 
                    disabled={currentQi === 0 || loading} 
                    onClick={() => setCurrentQi(currentQi - 1)}
                    style={navBtnSecondary}
                >
                    PRÉCÉDENT
                </button>
                
                {currentQi < quizzes.length - 1 ? (
                    <button 
                        disabled={!userAnswers[currentQi] || loading} 
                        onClick={() => setCurrentQi(currentQi + 1)}
                        style={navBtnPrimary}
                    >
                        SUIVANT <ArrowRight size={20} />
                    </button>
                ) : (
                    <button 
                        disabled={Object.keys(userAnswers).length < quizzes.length || loading}
                        onClick={handleValidate}
                        style={validateBtnStyle}
                    >
                        {loading ? "ENREGISTREMENT..." : "VALIDER LES RÉPONSES"}
                    </button>
                )}
            </div>

            <style>{`
                @keyframes slideUp { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform: translateY(0); } }
                @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
            `}</style>
        </div>
    );
};

// --- STYLES ---

const quizWrapper = { width: '100%', maxWidth: '850px', margin: '0 auto', animation: 'slideUp 0.6s ease-out' };
const errorBanner = { background: '#fef2f2', color: '#ef4444', padding: '15px 20px', borderRadius: '12px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 600, border: '1px solid #fee2e2' };

const quizHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' };
const headerInfo = { display: 'flex', flexDirection: 'column', gap: '5px' };
const stepIndicator = { fontSize: '11px', fontWeight: 900, color: '#0056b3', letterSpacing: '2px' };
const quizTitle = { fontSize: '28px', fontWeight: 900, color: '#1e293b', margin: 0 };

const progressContainer = { display: 'flex', alignItems: 'center', gap: '15px', width: '250px' };
const progressBarBg = { flex: 1, height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' };
const progressBarFill = { height: '100%', background: 'linear-gradient(90deg, #0056b3, #60a5fa)', transition: 'width 0.4s ease' };
const progressText = { fontSize: '13px', fontWeight: 800, color: '#94a3b8' };

const questionCard = { background: '#fff', padding: '45px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9', position: 'relative' };
const qBadge = { position: 'absolute', top: '-15px', left: '45px', background: '#0056b3', color: '#fff', padding: '8px 20px', borderRadius: '12px', fontSize: '12px', fontWeight: 900, boxShadow: '0 8px 15px rgba(0,86,179,0.3)' };
const questionText = { fontSize: '22px', fontWeight: 800, color: '#0f172a', lineHeight: 1.5, marginBottom: '40px', marginTop: '10px' };

const optionsList = { display: 'grid', gap: '15px' };
const optionBtn = (selected) => ({
    display: 'flex', alignItems: 'center', gap: '20px', padding: '22px 28px', 
    borderRadius: '20px', border: `2px solid ${selected ? '#0056b3' : '#f8fafc'}`,
    background: selected ? '#eff6ff' : '#f8fafc', transition: '0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
    cursor: 'pointer', textAlign: 'left', width: '100%'
});
const optionCircle = (selected) => ({
    width: '36px', height: '36px', borderRadius: '12px',
    background: selected ? '#0056b3' : '#fff', color: selected ? '#fff' : '#64748b',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 900,
    boxShadow: selected ? '0 5px 10px rgba(0,86,179,0.2)' : 'none'
});
const optionLabel = { fontSize: '16px', fontWeight: 600, color: '#334155' };

const navFooter = { display: 'flex', justifyContent: 'space-between', marginTop: '40px' };
const navBtnPrimary = { background: '#0056b3', color: '#fff', border: 'none', padding: '18px 35px', borderRadius: '18px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' };
const navBtnSecondary = { background: '#f1f5f9', color: '#64748b', border: 'none', padding: '18px 35px', borderRadius: '18px', fontWeight: 800, fontSize: '15px', cursor: 'pointer' };
const validateBtnStyle = { background: 'linear-gradient(135deg, #0056b3, #003d82)', color: '#fff', border: 'none', padding: '18px 45px', borderRadius: '18px', fontWeight: 900, fontSize: '16px', cursor: 'pointer', boxShadow: '0 10px 20px rgba(0,56,179,0.2)' };

const resultWrapper = { animation: 'fadeIn 0.8s ease-out' };
const resultCard = { textAlign: 'center', background: '#fff', padding: '60px 40px', borderRadius: '40px', boxShadow: '0 30px 60px rgba(0,56,179,0.1)', border: '1px solid #f1f5f9' };
const loaderContainer = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', padding: '40px 0' };
const loadingTitle = { fontSize: '24px', fontWeight: 800, color: '#1e293b', margin: 0 };

const scoreBadgeWrapper = { marginBottom: '30px' };
const scoreBadge = (success) => ({ width: '120px', height: '120px', background: success ? '#effdf4' : '#fef2f2', color: success ? '#10b981' : '#ef4444', borderRadius: '35px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: `0 15px 30px ${success ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}` });
const resultTitle = { fontSize: '32px', fontWeight: 900, color: '#1e293b', margin: '0 0 10px' };
const resultSubtitle = { fontSize: '16px', color: '#94a3b8', fontWeight: 600, marginBottom: '30px' };
const scoreBox = { marginBottom: '30px' };
const scoreCircle = { display: 'inline-flex', alignItems: 'baseline', gap: '5px' };
const scoreLarge = { fontSize: '82px', fontWeight: 900, color: '#0056b3', letterSpacing: '-4px' };
const scoreSmall = { fontSize: '28px', fontWeight: 800, color: '#cbd5e1' };
const resultDesc = { color: '#64748b', lineHeight: 1.7, maxWidth: '450px', margin: '0 auto 40px', fontSize: '15px' };

const actionRow = { display: 'flex', gap: '15px', justifyContent: 'center' };
const dashboardBtn = { background: '#f8fafc', color: '#1e293b', border: '1px solid #e2e8f0', padding: '18px 30px', borderRadius: '18px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' };
const statsBtn = { background: '#0056b3', color: '#fff', border: 'none', padding: '18px 35px', borderRadius: '18px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 8px 15px rgba(0,86,179,0.2)' };
const retryBtn = { background: '#ef4444', color: '#fff', border: 'none', padding: '18px 35px', borderRadius: '18px', fontWeight: 800, fontSize: '15px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', boxShadow: '0 8px 15px rgba(239,68,68,0.2)' };

export default QuizComponent;
