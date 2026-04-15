import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { 
    LayoutDashboard, BookOpen, PlusCircle, MessageSquare, Bot, LogOut, ChevronRight, Bell, Settings, Search
} from 'lucide-react';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    const navItems = [
        { to: "/", icon: <LayoutDashboard size={22} />, label: "Tableau de bord" },
        { to: "/courses", icon: <BookOpen size={22} />, label: "Catalogue BT" },
        { to: "/agent", icon: <Bot size={22} />, label: "Agent IA Expert" },
        { to: "/forum", icon: <MessageSquare size={22} />, label: "Espace Forum" },
    ];

    return (
        <aside style={sidebarStyle}>
            {/* Branding */}
            <div style={brandContainer}>
                <img 
                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Bank_of_Tunisia_logo.svg/2560px-Bank_of_Tunisia_logo.svg.png" 
                    alt="BT Logo" 
                    style={logoStyle}
                    onError={(e) => { e.target.src = "https://via.placeholder.com/150x40?text=BT+LOGO"; }}
                />
                <div style={brandText}>ACADÉMIE <span style={brandDot}>•</span></div>
            </div>

            {/* Action Button */}
            <div style={actionWrapper}>
                <button 
                    onClick={() => navigate('/add-course')} 
                    className="btn-cta" 
                    style={addCourseBtn}
                >
                    <PlusCircle size={20} />
                    <span>Nouveau Cours</span>
                </button>
            </div>

            {/* Navigation Links */}
            <nav style={navLinksContainer}>
                <div style={navLabel}>NAVIGATION PRINCIPALE</div>
                {navItems.map((item) => (
                    <NavLink 
                        key={item.to} 
                        to={item.to} 
                        style={({ isActive }) => navLinkStyle(isActive)}
                    >
                        {item.icon}
                        <span style={linkLabel}>{item.label}</span>
                        <ChevronRight size={16} style={chevronStyle} className="chevron" />
                    </NavLink>
                ))}
            </nav>

            {/* Footer / User Profile */}
            <div style={sidebarFooter}>
                <div style={userCard}>
                    <div style={avatarStyle}>{user.prenom?.[0]}{user.nom?.[0]}</div>
                    <div style={userInfo}>
                        <div style={userName}>{user.prenom} {user.nom}</div>
                        <div style={userRole}>{user.role}</div>
                    </div>
                </div>
                <button onClick={() => { logout(); navigate('/login'); }} style={logoutBtn}>
                    <LogOut size={18} />
                    <span>Déconnexion</span>
                </button>
            </div>
        </aside>
    );
};

// --- STYLES ---

const sidebarStyle = {
    width: '280px',
    height: '100vh',
    background: '#fff',
    borderRight: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    left: 0,
    top: 0,
    zIndex: 1000,
    padding: '30px 20px'
};

const brandContainer = {
    padding: '0 10px 40px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
};

const logoStyle = {
    height: '35px',
    objectFit: 'contain'
};

const brandText = {
    fontSize: '12px',
    fontWeight: 900,
    color: '#0056b3',
    letterSpacing: '3px',
    marginTop: '5px'
};

const brandDot = {
    color: '#ff8c00'
};

const actionWrapper = {
    marginBottom: '35px'
};

const addCourseBtn = {
    width: '100%',
    padding: '16px',
    borderRadius: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    fontSize: '15px',
    boxShadow: '0 10px 15px -3px rgba(255, 140, 0, 0.25)'
};

const navLinksContainer = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1
};

const navLabel = {
    fontSize: '10px',
    fontWeight: 900,
    color: '#94a3b8',
    letterSpacing: '1px',
    marginBottom: '15px',
    paddingLeft: '15px'
};

const navLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '14px 18px',
    borderRadius: '14px',
    textDecoration: 'none',
    color: isActive ? '#0056b3' : '#64748b',
    background: isActive ? '#f0f7ff' : 'transparent',
    fontWeight: 700,
    fontSize: '14.5px',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    position: 'relative'
});

const linkLabel = {
    flex: 1
};

const chevronStyle = {
    opacity: 0.5
};

const sidebarFooter = {
    borderTop: '1px solid #f1f5f9',
    paddingTop: '25px',
    marginTop: 'auto'
};

const userCard = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    background: '#f8fafc',
    borderRadius: '16px',
    marginBottom: '15px'
};

const avatarStyle = {
    width: '40px',
    height: '40px',
    background: '#0056b3',
    color: '#fff',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 900
};

const userInfo = {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
};

const userName = {
    fontSize: '14px',
    fontWeight: 800,
    color: '#1e293b',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
};

const userRole = {
    fontSize: '10px',
    fontWeight: 800,
    color: '#94a3b8',
    textTransform: 'uppercase'
};

const logoutBtn = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 18px',
    background: 'none',
    border: 'none',
    color: '#ef4444',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
    borderRadius: '12px',
    transition: 'background 0.2s'
};

export default Sidebar;
