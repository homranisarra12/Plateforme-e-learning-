import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';

import { AuthProvider, useAuth } from './AuthContext';
import AuthPage from './AuthPage';
import Dashboard from './Dashboard';
import UserDashboard from './UserDashboard';
import CourseExperience from './components/CourseExperience';
import Sidebar from './Sidebar';
import AIAgent from './components/AIAgent';
import Forum from './components/Forum';
import CourseUploadForm from './components/CourseUploadForm';

const Guard = ({ children }) => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    return children;
};

const AppContent = () => {
    const { user, token } = useAuth();

    // Intercepteur Axios pour injecter le token
    React.useEffect(() => {
        if (token) {
            const interceptor = axios.interceptors.request.use(config => {
                config.headers.Authorization = `Bearer ${token}`;
                return config;
            });
            return () => axios.interceptors.request.eject(interceptor);
        }
    }, [token]);

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>
            {user && <Sidebar />}
            <div style={{ flex: 1, marginLeft: user ? '280px' : 0, transition: 'margin 0.3s' }}>
                <Routes>
                    <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage />} />
                    
                    {/* Routes principales demandées */}
                    <Route path="/" element={<Guard><UserDashboard /></Guard>} />
                    <Route path="/courses" element={<Guard><Dashboard /></Guard>} />
                    <Route path="/add-course" element={<Guard><CourseUploadForm /></Guard>} />
                    <Route path="/course/:id" element={<Guard><CourseExperience /></Guard>} />
                    <Route path="/agent" element={<Guard><AIAgent /></Guard>} />
                    <Route path="/forum" element={<Guard><Forum /></Guard>} />
                    
                    {/* Fallbacks */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </div>
        </div>
    );
};

const App = () => (
    <AuthProvider>
        <Router>
            <AppContent />
        </Router>
    </AuthProvider>
);

export default App;
