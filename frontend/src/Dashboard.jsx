import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { 
    LayoutDashboard, PlusCircle, Loader2, 
    GraduationCap, User, Trash2, Edit, Search, FileText, Filter, BookOpen, LogOut, ChevronRight, Sparkles
} from 'lucide-react';
import CourseUploadForm from './components/CourseUploadForm';

const Dashboard = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('Tous');
    const [view, setView] = useState('grid');
    const [searchTerm, setSearchTerm] = useState('');

    const config = { headers: { Authorization: `Bearer ${token}` } };

    useEffect(() => { 
        loadCourses();
        loadCategories();
    }, []);

    const loadCourses = () => axios.get('http://localhost:3000/api/courses', config).then(r => setCourses(r.data)).catch(e => console.error(e));
    const loadCategories = () => axios.get('http://localhost:3000/api/courses/categories', config).then(r => setCategories(r.data)).catch(e => console.error(e));

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if(window.confirm("Supprimer ce module ?")) {
            await axios.delete(`http://localhost:3000/api/courses/${id}`, config);
            loadCourses();
            loadCategories();
        }
    };

    const filteredCourses = courses.filter(c => {
        const matchesSearch = (c.titre || "").toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'Tous' || c.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '40px' }}>
                <header style={headerFlex}>
                    <div>
                        <h1 style={pageTitle}>Catalogue de Formations</h1>
                        <p style={pageSubtitle}>Développez vos compétences avec l'expertise de la Banque de Tunisie.</p>
                    </div>
                    
                    <div style={headerActions}>
                        <div style={searchWrapper}>
                            <Search style={searchIcon} size={18} />
                            <input 
                                placeholder="Rechercher un cours..." 
                                onChange={e => setSearchTerm(e.target.value)}
                                style={searchInputStyle}
                            />
                        </div>
                        {(user?.role === 'ADMIN' || user?.role === 'FORMATEUR') && view === 'grid' && (
                            <button onClick={() => setView('create')} style={createBtn}>
                                <PlusCircle size={20}/> Nouveau Cours
                            </button>
                        )}
                    </div>
                </header>

                {view === 'grid' && (
                    <div className="animate-fade-in">
                        <div style={filterContainerStyle}>
                            <button 
                                onClick={() => setSelectedCategory('Tous')}
                                style={filterBtnStyle(selectedCategory === 'Tous')}
                            >
                                Tous les cours
                            </button>
                            {categories.map(cat => (
                                <button 
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    style={filterBtnStyle(selectedCategory === cat)}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <div style={gridStyle}>
                            {filteredCourses.map(c => (
                                <div key={c.course_id} onClick={() => navigate(`/course/${c.course_id}`)} className="fintech-card" style={cardStyle}>
                                    <div style={cardImageContainer}>
                                        {c.image_url ? (
                                            <img src={`http://localhost:3000${c.image_url}`} style={cardImage} alt={c.titre} />
                                        ) : (
                                            <div style={placeholderImageStyle}><BookOpen size={40} color="#fff" opacity={0.5} /></div>
                                        )}
                                        <div style={categoryBadge}>{c.category || 'Général'}</div>
                                    </div>
                                    <div style={{ padding: '25px' }}>
                                        <div style={domaineLabel}>{c.domaine}</div>
                                        <h3 style={cardTitle}>{c.titre}</h3>
                                        
                                        <div style={cardFooter}>
                                            <div style={aiBadge}><Sparkles size={12} /> IA Expert</div>
                                            <div style={{ display: 'flex', gap: '10px' }}>
                                                {(user?.role !== 'AGENT') && (
                                                    <button onClick={(e) => handleDelete(c.course_id, e)} style={trashBtnStyle}><Trash2 size={16}/></button>
                                                )}
                                                <div style={goBtn}><ChevronRight size={20} /></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {view === 'create' && (
                    <div className="animate-fade-in">
                        <button onClick={() => {setView('grid'); loadCourses(); loadCategories();}} style={backToCatalog}>
                            ← Retour au catalogue
                        </button>
                        <CourseUploadForm />
                    </div>
                )}
            </div>
        </div>
    );
};

const headerFlex = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px', gap: '20px', flexWrap: 'wrap' };
const pageTitle = { fontSize: '32px', fontWeight: 900, color: '#1e293b', margin: 0, letterSpacing: '-1px' };
const pageSubtitle = { color: '#64748b', fontWeight: 600, marginTop: '5px' };
const headerActions = { display: 'flex', alignItems: 'center', gap: '15px' };
const searchWrapper = { position: 'relative' };
const searchIcon = { position: 'absolute', left: '15px', top: '14px', color: '#94a3b8' };
const searchInputStyle = { padding: '14px 20px 14px 45px', borderRadius: '16px', border: '1px solid #e2e8f0', outline: 'none', width: '350px', fontSize: '14px', background: '#fff', fontWeight: 600 };
const createBtn = { background: '#ff8c00', color: '#fff', border: 'none', padding: '14px 25px', borderRadius: '16px', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px' };
const filterContainerStyle = { display: 'flex', gap: '12px', marginBottom: '40px', overflowX: 'auto', paddingBottom: '10px' };
const filterBtnStyle = (active) => ({ padding: '12px 24px', borderRadius: '14px', border: 'none', background: active ? '#0056b3' : '#fff', color: active ? '#fff' : '#64748b', fontWeight: 700, cursor: 'pointer', transition: '0.3s' });
const gridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' };
const cardStyle = { background: '#fff', borderRadius: '30px', overflow: 'hidden', cursor: 'pointer', border: '1px solid #f1f5f9' };
const cardImageContainer = { height: '200px', position: 'relative', background: 'linear-gradient(135deg, #0056b3 0%, #003d82 100%)' };
const cardImage = { width: '100%', height: '100%', objectFit: 'cover' };
const placeholderImageStyle = { width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const categoryBadge = { position: 'absolute', top: '20px', left: '20px', background: 'rgba(255,255,255,0.95)', color: '#0056b3', padding: '6px 14px', borderRadius: '12px', fontSize: '11px', fontWeight: 900 };
const domaineLabel = { fontSize: '11px', fontWeight: 800, color: '#0056b3', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '1px' };
const cardTitle = { fontSize: '19px', fontWeight: 900, margin: '0 0 20px 0', color: '#1e293b', lineHeight: 1.4 };
const cardFooter = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px', borderTop: '1px solid #f8fafc' };
const aiBadge = { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#8b5cf6', background: '#f5f3ff', padding: '6px 12px', borderRadius: '100px' };
const goBtn = { width: '40px', height: '40px', background: '#f8fafc', color: '#0056b3', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const trashBtnStyle = { background: '#fff1f2', color: '#ef4444', border: 'none', width: '40px', height: '40px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' };
const backToCatalog = { background: 'none', border: 'none', color: '#0056b3', fontWeight: 800, cursor: 'pointer', marginBottom: '30px', display: 'flex', alignItems: 'center', gap: '10px' };

export default Dashboard;
