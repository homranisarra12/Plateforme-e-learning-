import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { LayoutDashboard, BookOpen, LogOut, Sparkles, MessageCircle, Bell, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    if (!user) return null;

    const isActive = (path) => location.pathname === path;

    return (
        <nav className="sticky-header shadow-sm" style={navStyle}>
            <div style={containerStyle}>
                {/* Logo Section */}
                <Link to="/dashboard" style={logoContainer}>
                    <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Bank_of_Tunisia_logo.svg/2560px-Bank_of_Tunisia_logo.svg.png" 
                        alt="BT Logo" 
                        style={logoImg}
                        onError={(e) => {
                            e.target.src = "https://via.placeholder.com/150x40?text=BANQUE+DE+TUNISIE";
                        }}
                    />
                    <div style={logoDivider}></div>
                    <span style={appName}>ACADÉMIE</span>
                </Link>

                {/* Nav Links */}
                <div style={linksContainer}>
                    <NavLink to="/dashboard" icon={<LayoutDashboard size={18} />} label="Tableau de bord" active={isActive('/dashboard') || isActive('/')} />
                    <NavLink to="/agent" icon={<Sparkles size={18} />} label="Agent IA" active={isActive('/agent')} />
                    <NavLink to="/forum" icon={<MessageCircle size={18} />} label="Forum" active={isActive('/forum')} />
                    {user.role === 'ADMIN' && (
                        <NavLink to="/admin" icon={<User size={18} />} label="Administration" active={isActive('/admin')} />
                    )}
                </div>

                {/* Right Actions */}
                <div style={actionsContainer}>
                    <button style={iconBtn} aria-label="Notifications"><Bell size={20} /></button>
                    <div style={userProfile}>
                        <div style={avatarStyle}>{user.prenom?.[0]}{user.nom?.[0]}</div>
                        <div style={userInfo}>
                            <span style={userName}>{user.prenom} {user.nom}</span>
                            <span style={userRole}>{user.role}</span>
                        </div>
                    </div>
                    <button onClick={() => { logout(); navigate('/login'); }} style={logoutBtn} title="Déconnexion">
                        <LogOut size={18} />
                    </button>
                </div>
            </div>
        </nav>
    );
};

const NavLink = ({ to, icon, label, active }) => (
    <Link to={to} style={navLinkStyle(active)}>
        {icon}
        <span style={{ marginLeft: '8px' }}>{label}</span>
        {active && <div style={activeIndicator}></div>}
    </Link>
);

// --- STYLES ---

const navStyle = {
    height: '80px',
    display: 'flex',
    alignItems: 'center',
    padding: '0 40px',
    background: '#fff',
    borderBottom: '1px solid #e2e8f0'
};

const containerStyle = {
    maxWidth: '1400px',
    width: '100%',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
};

const logoContainer = {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    textDecoration: 'none'
};

const logoImg = {
    height: '35px',
    objectFit: 'contain'
};

const logoDivider = {
    width: '1px',
    height: '24px',
    background: '#e2e8f0'
};

const appName = {
    fontSize: '20px',
    fontWeight: 900,
    color: '#0056b3',
    letterSpacing: '1px'
};

const linksContainer = {
    display: 'flex',
    alignItems: 'center',
    gap: '40px'
};

const navLinkStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    textDecoration: 'none',
    color: active ? '#0056b3' : '#64748b',
    fontSize: '15px',
    fontWeight: 700,
    padding: '10px 0',
    position: 'relative',
    transition: 'color 0.2s ease'
});

const activeIndicator = {
    position: 'absolute',
    bottom: '-28px',
    left: 0,
    right: 0,
    height: '4px',
    background: '#0056b3',
    borderRadius: '4px 4px 0 0'
};

const actionsContainer = {
    display: 'flex',
    alignItems: 'center',
    gap: '24px'
};

const iconBtn = {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '10px',
    borderRadius: '12px',
    transition: 'all 0.2s',
    display: 'flex',
    hover: { background: '#f8fafc', color: '#0056b3' }
};

const userProfile = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '8px 16px',
    borderRadius: '16px',
    background: '#f8fafc',
    border: '1px solid #f1f5f9'
};

const avatarStyle = {
    width: '36px',
    height: '36px',
    background: '#0056b3',
    color: '#fff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 800
};

const userInfo = {
    display: 'flex',
    flexDirection: 'column'
};

const userName = {
    fontSize: '14px',
    fontWeight: 700,
    color: '#1e293b'
};

const userRole = {
    fontSize: '11px',
    fontWeight: 800,
    color: '#94a3b8',
    textTransform: 'uppercase'
};

const logoutBtn = {
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    padding: '10px',
    borderRadius: '12px',
    transition: 'all 0.2s',
    display: 'flex'
};

export default Navbar;
