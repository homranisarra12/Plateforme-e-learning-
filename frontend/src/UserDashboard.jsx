import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
    Activity, Award, BarChart3, TrendingUp, Clock, 
    MessageSquare, Zap, ChevronRight, LayoutDashboard, Target, BookOpen, Sparkles
} from 'lucide-react';
import { 
    Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
    Area, AreaChart, Tooltip, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { useAuth } from './AuthContext';
import { useNavigate } from 'react-router-dom';

const UserDashboard = () => {
    const { user, token } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [reco, setReco] = useState(null);
    const [recentCourses, setRecentCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        try {
            const [s, r, c] = await Promise.all([
                axios.get('http://localhost:3000/api/user/stats', config),
                axios.get('http://localhost:3000/api/user/recommendations', config),
                axios.get('http://localhost:3000/api/courses', config) // Simulation des cours récents via le catalogue
            ]);
            setStats(s.data);
            setReco(r.data);
            setRecentCourses(c.data.slice(0, 3)); // On prend les 3 derniers cours
        } catch (err) {
            console.error("Erreur chargement dashboard:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData();
    }, [token]);

    if (loading) return <div style={loaderStyle}><div className="spinner"></div></div>;

    return (
        <div style={containerStyle} className="animate-fade-in">
            <main style={mainContent}>
                <header style={headerStyle}>
                    <div>
                        <h1 style={titleStyle}>Tableau de Bord</h1>
                        <p style={subtitleStyle}>Ravi de vous revoir, <span style={{color: '#0056b3', fontWeight: 800}}>{user?.prenom}</span>.</p>
                    </div>
                    <div style={dateCard}>
                        <TrendingUp size={16} color="#10b981" />
                        <span>Score Actuel : {stats?.progression || 0}%</span>
                    </div>
                </header>

                <div style={topGrid}>
                    {/* Jauge Principale */}
                    <div className="fintech-card" style={gaugeCard}>
                        <div style={{ width: 140, height: 140 }}>
                            <CircularProgressbar 
                                value={stats?.progression || 0} 
                                text={`${Math.round(stats?.progression || 0)}%`}
                                styles={buildStyles({
                                    pathColor: '#0056b3',
                                    textColor: '#0056b3',
                                    trailColor: '#f1f5f9',
                                    strokeLinecap: 'round',
                                    textSize: '20px'
                                })}
                            />
                        </div>
                        <div style={gaugeInfo}>
                            <h3 style={gaugeLabel}>Progression Académique</h3>
                            <p style={gaugeSub}>{stats?.assiduite?.courses_finished || 0} modules complétés avec succès.</p>
                            <div style={badgeRow}>
                                <div style={miniBadge}><Award size={12} /> Certifié</div>
                                <div style={miniBadge}><Target size={12} /> Expert</div>
                            </div>
                        </div>
                    </div>

                    <div style={statsGrid}>
                        <StatItem icon={<Activity color="#6366f1" />} label="Rendement" value={`${stats?.performance?.[stats.performance.length-1]?.score || 0}%`} trend="+2.4%" />
                        <StatItem icon={<MessageSquare color="#10b981" />} label="Interactions" value={stats?.interactivite || 0} trend="Top 10%" />
                        <StatItem icon={<Clock color="#f59e0b" />} label="Temps Passé" value={`${stats?.assiduite?.temps || 0} min`} trend="Stable" />
                    </div>
                </div>

                {/* Section Mes Cours Récents - NOUVEAU */}
                <section style={recentSection}>
                    <div style={sectionHeader}>
                        <h2 style={sectionTitle}>Mes Cours Récents</h2>
                        <button onClick={() => navigate('/courses')} style={viewAllBtn}>Tout voir</button>
                    </div>
                    <div style={recentGrid}>
                        {recentCourses.length > 0 ? recentCourses.map(course => (
                            <div key={course.course_id} className="fintech-card" style={recentCard}>
                                <div style={courseIcon}><BookOpen size={20} color="#0056b3" /></div>
                                <div style={courseInfo}>
                                    <div style={courseCategory}>{course.category}</div>
                                    <div style={courseTitle}>{course.titre}</div>
                                </div>
                                <button onClick={() => navigate(`/course/${course.course_id}`)} style={openCourseBtn}>
                                    Ouvrir <ChevronRight size={16} />
                                </button>
                            </div>
                        )) : (
                            <div style={emptyRecent}>Aucun cours suivi récemment. Explorez le catalogue !</div>
                        )}
                    </div>
                </section>

                <div style={chartsGrid}>
                    {/* Radar Chart */}
                    <div className="fintech-card" style={glassCard}>
                        <div style={cardHeader}>
                            <BarChart3 size={18} color="#0056b3" />
                            <h3 style={cardTitle}>Compétences Métier</h3>
                        </div>
                        <div style={{ height: 320 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={stats?.skills || []}>
                                    <PolarGrid stroke="#e2e8f0" />
                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }} />
                                    <Radar name="Score" dataKey="A" stroke="#0056b3" fill="#0056b3" fillOpacity={0.5} />
                                </RadarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Area Chart */}
                    <div className="fintech-card" style={glassCard}>
                        <div style={cardHeader}>
                            <TrendingUp size={18} color="#0056b3" />
                            <h3 style={cardTitle}>Évolution de la Performance</h3>
                        </div>
                        <div style={{ height: 320 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats?.performance || []}>
                                    <defs>
                                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#0056b3" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#0056b3" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 600 }} />
                                    <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                                    <Area type="monotone" dataKey="score" stroke="#0056b3" fillOpacity={1} fill="url(#colorScore)" strokeWidth={4} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Suggestion IA Style Fintech */}
                {reco?.course && (
                    <div style={recoCard}>
                        <div style={recoInfo}>
                            <div style={recoTag}><Zap size={14} fill="#fff" /> RECOMMANDÉ POUR VOUS</div>
                            <h2 style={recoTitle}>{reco.course.titre}</h2>
                            <p style={recoReason}>{reco.reason || "Basé sur votre profil de compétences et vos récents progrès."}</p>
                            <button onClick={() => navigate(`/course/${reco.course.course_id}`)} className="btn-cta" style={recoBtn}>
                                Reprendre l'apprentissage <ChevronRight size={18} />
                            </button>
                        </div>
                        <div style={recoVisual}>
                             <div style={{ width: 100, height: 100 }}>
                                <CircularProgressbar 
                                    value={(reco.score_pertinence || 0.85) * 100} 
                                    text={`${Math.round((reco.score_pertinence || 0.85) * 100)}%`}
                                    styles={buildStyles({ pathColor: '#fff', textColor: '#fff', trailColor: 'rgba(255,255,255,0.2)', textSize: '24px' })}
                                />
                             </div>
                            <div style={recoVisualLabel}>PERTINENCE IA</div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

const StatItem = ({ icon, label, value, trend }) => (
    <div className="fintech-card" style={statItemStyle}>
        <div style={statIcon}>{icon}</div>
        <div style={{ flex: 1 }}>
            <div style={statLabel}>{label}</div>
            <div style={statValue}>{value}</div>
        </div>
        <div style={statTrend}>{trend}</div>
    </div>
);

// --- STYLES ---

const containerStyle = { minHeight: '100vh', background: '#f8fafc', padding: '40px' };
const mainContent = { maxWidth: '1300px', margin: '0 auto' };
const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' };
const titleStyle = { fontSize: '36px', fontWeight: 900, color: '#0f172a', letterSpacing: '-1.5px' };
const subtitleStyle = { color: '#64748b', fontSize: '16px', fontWeight: 500, marginTop: '5px' };
const dateCard = { display: 'flex', alignItems: 'center', gap: '10px', background: '#fff', padding: '12px 24px', borderRadius: '16px', fontSize: '14px', fontWeight: 800, color: '#1e293b', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' };

const topGrid = { display: 'grid', gridTemplateColumns: '1.2fr 2fr', gap: '30px', marginBottom: '40px' };
const gaugeCard = { background: '#fff', padding: '40px', borderRadius: '32px', display: 'flex', alignItems: 'center', gap: '40px' };
const gaugeInfo = { flex: 1 };
const gaugeLabel = { fontSize: '20px', fontWeight: 900, color: '#1e293b', marginBottom: '8px' };
const gaugeSub = { fontSize: '14px', color: '#64748b', fontWeight: 500, lineHeight: 1.5, marginBottom: '20px' };
const badgeRow = { display: 'flex', gap: '10px' };
const miniBadge = { padding: '6px 12px', background: '#eff6ff', color: '#0056b3', borderRadius: '100px', fontSize: '11px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' };

const statsGrid = { display: 'grid', gridTemplateColumns: '1fr', gap: '15px' };
const statItemStyle = { background: '#fff', padding: '20px 30px', borderRadius: '24px', display: 'flex', alignItems: 'center', gap: '25px' };
const statIcon = { width: '54px', height: '54px', borderRadius: '18px', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const statLabel = { fontSize: '13px', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' };
const statValue = { fontSize: '24px', fontWeight: 900, color: '#0f172a' };
const statTrend = { fontSize: '12px', fontWeight: 800, color: '#10b981', background: '#f0fdf4', padding: '4px 10px', borderRadius: '8px' };

// Recent Courses Styles
const recentSection = { marginBottom: '40px' };
const sectionHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' };
const sectionTitle = { fontSize: '20px', fontWeight: 900, color: '#1e293b', margin: 0 };
const viewAllBtn = { background: 'none', border: 'none', color: '#0056b3', fontWeight: 800, cursor: 'pointer', fontSize: '14px' };
const recentGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' };
const recentCard = { background: '#fff', padding: '20px', borderRadius: '24px', display: 'flex', alignItems: 'center', gap: '15px' };
const courseIcon = { width: '45px', height: '45px', borderRadius: '12px', background: '#f0f7ff', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const courseInfo = { flex: 1 };
const courseCategory = { fontSize: '10px', fontWeight: 800, color: '#0056b3', textTransform: 'uppercase', marginBottom: '4px' };
const courseTitle = { fontSize: '14px', fontWeight: 800, color: '#1e293b', lineHeight: 1.3 };
const openCourseBtn = { background: '#f8fafc', border: '1px solid #e2e8f0', color: '#1e293b', padding: '8px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' };
const emptyRecent = { gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: '#94a3b8', fontWeight: 600, background: '#fff', borderRadius: '24px', border: '1px dashed #e2e8f0' };

const chartsGrid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' };
const glassCard = { background: '#fff', padding: '35px', borderRadius: '32px' };
const cardHeader = { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '30px' };
const cardTitle = { fontSize: '16px', fontWeight: 900, color: '#1e293b', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' };

const recoCard = { background: 'linear-gradient(135deg, #0056b3 0%, #002a5c 100%)', padding: '50px', borderRadius: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff', boxShadow: '0 20px 40px rgba(0, 86, 179, 0.25)' };
const recoInfo = { flex: 1 };
const recoTag = { background: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '100px', fontSize: '11px', fontWeight: 900, display: 'inline-flex', alignItems: 'center', gap: '10px', marginBottom: '25px', letterSpacing: '1px' };
const recoTitle = { fontSize: '32px', fontWeight: 900, marginBottom: '15px', letterSpacing: '-1px' };
const recoReason = { opacity: 0.8, marginBottom: '35px', maxWidth: '550px', fontSize: '17px', lineHeight: 1.6 };
const recoBtn = { background: '#ff8c00', color: '#fff', border: 'none', padding: '18px 36px', borderRadius: '20px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '16px' };
const recoVisual = { width: '150px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' };
const recoVisualLabel = { fontSize: '11px', fontWeight: 900, opacity: 0.9, letterSpacing: '1px' };

const loaderStyle = { height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' };

export default UserDashboard;
