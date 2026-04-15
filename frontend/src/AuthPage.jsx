import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { LogIn, UserPlus, ShieldCheck, Mail, Lock, User as UserIcon } from 'lucide-react';

const AuthPage = () => {
    const { login } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [form, setForm] = useState({ email: '', password: '', nom: '', prenom: '', role: 'AGENT' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
            const res = await axios.post(`http://localhost:3000${endpoint}`, form);
            login(res.data.user, res.data.token);
        } catch (err) {
            alert(err.response?.data?.error || "Erreur de connexion");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <div className="animate-fade-in" style={cardStyle}>
                {/* Logo Branding */}
                <div style={logoWrapper}>
                    <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Bank_of_Tunisia_logo.svg/2560px-Bank_of_Tunisia_logo.svg.png" 
                        alt="BT Logo" 
                        style={logoImg}
                        onError={(e) => { e.target.src = "https://via.placeholder.com/200x60?text=BANQUE+DE+TUNISIE"; }}
                    />
                    <div style={logoSubtitle}>PORTAIL ACADÉMIQUE</div>
                </div>

                <h2 style={titleStyle}>{isLogin ? 'Espace Connexion' : 'Créer un compte'}</h2>
                <p style={subtitleStyle}>Accédez aux ressources de formation de la Banque de Tunisie.</p>
                
                <form onSubmit={handleSubmit} style={formStyle}>
                    {!isLogin && (
                        <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                            <div style={inputGroup}>
                                <UserIcon size={18} style={inputIcon} />
                                <input style={inputStyle} placeholder="Prénom" onChange={e => setForm({...form, prenom: e.target.value})} required />
                            </div>
                            <div style={inputGroup}>
                                <input style={inputStyle} placeholder="Nom" onChange={e => setForm({...form, nom: e.target.value})} required />
                            </div>
                        </div>
                    )}
                    
                    <div style={inputGroup}>
                        <Mail size={18} style={inputIcon} />
                        <input style={inputStyle} type="email" placeholder="Email professionnel" onChange={e => setForm({...form, email: e.target.value})} required />
                    </div>
                    
                    <div style={inputGroup}>
                        <Lock size={18} style={inputIcon} />
                        <input style={inputStyle} type="password" placeholder="Mot de passe" onChange={e => setForm({...form, password: e.target.value})} required />
                    </div>

                    <button type="submit" disabled={loading} className="btn-cta" style={btnStyle}>
                        {loading ? 'Traitement...' : (isLogin ? (
                            <><LogIn size={20} /> Se connecter</>
                        ) : (
                            <><UserPlus size={20} /> Créer mon accès</>
                        ))}
                    </button>
                </form>

                <div style={footerStyle}>
                    <p onClick={() => setIsLogin(!isLogin)} style={toggleText}>
                        {isLogin ? "Nouveau sur la plateforme ? Créer un compte" : "Déjà un compte ? Se connecter"}
                    </p>
                    <div style={securityBadge}>
                        <ShieldCheck size={14} color="#10b981" />
                        <span>Sécurisé par BT Infrastructure</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- STYLES ---

const containerStyle = { 
    height: '100vh', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    padding: '20px'
};

const cardStyle = { 
    background: '#fff', 
    padding: '60px 50px', 
    borderRadius: '40px', 
    boxShadow: '0 25px 50px -12px rgba(0, 86, 179, 0.12)', 
    width: '100%', 
    maxWidth: '480px',
    border: '1px solid #f1f5f9',
    textAlign: 'center'
};

const logoWrapper = { marginBottom: '40px' };
const logoImg = { height: '50px', objectFit: 'contain', marginBottom: '12px' };
const logoSubtitle = { fontSize: '12px', fontWeight: 900, color: '#94a3b8', letterSpacing: '3px', textTransform: 'uppercase' };

const titleStyle = { color: '#0f172a', marginBottom: '10px', fontWeight: 900, fontSize: '28px', letterSpacing: '-1px' };
const subtitleStyle = { color: '#64748b', fontSize: '15px', marginBottom: '40px', fontWeight: 500 };

const formStyle = { textAlign: 'left' };
const inputGroup = { position: 'relative', marginBottom: '20px', flex: 1 };
const inputIcon = { position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' };
const inputStyle = { width: '100%', padding: '18px 20px 18px 50px', borderRadius: '18px', border: '2px solid #f1f5f9', background: '#f8fafc', fontSize: '15px', fontWeight: 600, outline: 'none', transition: 'all 0.2s focus' };

const btnStyle = { 
    width: '100%', 
    padding: '20px', 
    borderRadius: '20px', 
    fontSize: '17px', 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: '12px', 
    marginTop: '10px',
    boxShadow: '0 10px 20px rgba(255, 140, 0, 0.2)'
};

const footerStyle = { marginTop: '40px' };
const toggleText = { cursor: 'pointer', color: '#0056b3', fontWeight: 800, fontSize: '14px', marginBottom: '25px' };
const securityBadge = { display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#f0fdf4', borderRadius: '100px', fontSize: '12px', color: '#166534', fontWeight: 700 };

export default AuthPage;
