import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import CourseView from './CourseView';
import FlashcardsComponent from './FlashcardsComponent';
import QuizComponent from './QuizComponent';
import { ArrowLeft, Clock, CheckCircle2, BookOpen, Zap, Trophy } from 'lucide-react';
import { useAuth } from '../AuthContext';

const CourseExperience = () => {
    const { id: courseId } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();
    
    const [step, setStep] = useState(1);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [courseRead, setCourseRead] = useState(false);
    
    const startTimeRef = useRef(Date.now());
    const config = { headers: { Authorization: `Bearer ${token}` } };

    useEffect(() => {
        const fetchCourse = async () => {
            try {
                const res = await axios.get(`http://localhost:3000/api/courses/${courseId}`, config);
                setData(res.data);
            } catch (err) {
                console.error("Erreur:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCourse();

        return () => {
            const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000 / 60);
            if (timeSpent > 0) {
                axios.post('http://localhost:3000/api/user/progress/time', { 
                    course_id: courseId, 
                    temps_ajoute: timeSpent,
                    progression_pct: calculatePct(step)
                }, config).catch(() => {});
            }
        };
    }, [courseId]);

    const calculatePct = (s) => {
        if (s === 3) return 66;
        if (s === 2) return 33;
        return 10;
    };

    const handleStepFinish = async (currentStep) => {
        const nextStep = currentStep + 1;
        if (nextStep <= 3) {
            setStep(nextStep);
            axios.post('http://localhost:3000/api/user/progress/time', {
                course_id: courseId,
                temps_ajoute: 0,
                progression_pct: calculatePct(nextStep)
            }, config);
            window.scrollTo(0, 0);
        }
    };

    const handleQuizComplete = async (score) => {
        navigate('/dashboard');
    };

    if (loading) return <div style={fullPageCenter}><div className="spinner"></div></div>;

    return (
        <div style={containerStyle}>
            <div style={headerStyle}>
                <button onClick={() => navigate('/dashboard')} style={backBtn}>
                    <ArrowLeft size={18} /> Retour
                </button>
                <div style={stepperContainer}>
                    <StepItem active={step === 1} done={step > 1} label="Cours" icon={<BookOpen size={16}/>} />
                    <div style={stepLine(step > 1)}></div>
                    <StepItem active={step === 2} done={step > 2} label="Révision" icon={<Zap size={16}/>} />
                    <div style={stepLine(step > 2)}></div>
                    <StepItem active={step === 3} done={false} label="Quiz" icon={<Trophy size={16}/>} />
                </div>
                <div style={timeTracker}><Clock size={16} /> Session active</div>
            </div>

            <main style={contentArea}>
                {step === 1 && (
                    <CourseView 
                        title={data.titre} 
                        content={data.cours_markdown} 
                        summary={data.summary}
                        sourceUrl={data.source_url}
                        isRead={courseRead}
                        onFinish={() => { setCourseRead(true); handleStepFinish(1); }} 
                    />
                )}
                {step === 2 && (
                    <FlashcardsComponent 
                        flashcards={data.flashcards} 
                        onFinish={() => handleStepFinish(2)} 
                    />
                )}
                {step === 3 && (
                    <QuizComponent 
                        quizzes={data.quizzes} 
                        courseId={courseId}
                        onComplete={handleQuizComplete} 
                    />
                )}
            </main>
        </div>
    );
};

const StepItem = ({ active, done, label, icon }) => (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap: '8px' }}>
        <div style={stepCircle(active, done)}>
            {done ? <CheckCircle2 size={16} /> : icon}
        </div>
        <span style={stepLabel(active, done)}>{label}</span>
    </div>
);

const containerStyle = { minHeight: '100vh', background: '#fff', fontFamily: "'Plus Jakarta Sans', sans-serif" };
const headerStyle = { 
    height: '80px', background: '#fff', borderBottom: '1px solid #f1f5f9', 
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
    padding: '0 40px', position: 'sticky', top: 0, zIndex: 100 
};
const stepperContainer = { display: 'flex', alignItems: 'center', gap: '20px' };
const stepCircle = (active, done) => ({
    width: '36px', height: '36px', borderRadius: '12px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: done ? '#10b981' : (active ? '#0056b3' : '#f1f5f9'),
    color: (active || done) ? '#fff' : '#94a3b8',
    transition: '0.3s'
});
const stepLabel = (active, done) => ({ 
    fontSize: '11px', fontWeight: 800, 
    color: (active || done) ? '#1e293b' : '#94a3b8', 
    textTransform: 'uppercase' 
});
const stepLine = (done) => ({ width: '60px', height: '2px', background: done ? '#10b981' : '#f1f5f9' });
const backBtn = { background: 'none', border: 'none', color: '#64748b', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' };
const timeTracker = { background: '#eff6ff', padding: '8px 16px', borderRadius: '10px', color: '#0056b3', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' };
const contentArea = { maxWidth: '1000px', margin: '40px auto', padding: '0 20px' };
const fullPageCenter = { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' };

export default CourseExperience;
