import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import { User } from 'lucide-react';

const Forum = () => {
    const { user, token } = useAuth();
    const [posts, setPosts] = useState([]);
    const [msg, setMsg] = useState('');

    useEffect(() => { loadForum(); }, []);

    const loadForum = () => axios.get('http://localhost:3000/api/forum', {
        headers: { Authorization: `Bearer ${token}` }
    }).then(r => setPosts(r.data)).catch(e => console.error(e));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!msg.trim()) return;
        try {
            await axios.post('http://localhost:3000/api/forum', { message: msg }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMsg(''); loadForum();
        } catch (e) { alert("Erreur lors de la publication."); }
    };

    return (
        <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px' }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontWeight: 900, color: '#0056b3' }}>Espace d'Échange BT Académie</h1>
                <p style={{ color: '#64748b' }}>Partagez vos connaissances et progressez ensemble.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ background: '#fff', padding: '25px', borderRadius: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', marginBottom: '40px', display: 'flex', gap: '15px' }}>
                <textarea 
                    value={msg} onChange={e => setMsg(e.target.value)}
                    placeholder="Une question ? Un retour d'expérience ?"
                    style={{ flex: 1, padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none', resize: 'none', height: '80px', color: '#1e293b' }}
                />
                <button type="submit" style={{ background: '#0056b3', color: '#fff', border: 'none', padding: '0 25px', borderRadius: '12px', fontWeight: 800, cursor: 'pointer' }}>
                    Publier
                </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {posts.map((p, i) => (
                    <div key={i} style={{ background: '#fff', padding: '25px', borderRadius: '24px', boxShadow: '0 4px 6px rgba(0,0,0,0.02)', border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ background: '#eff6ff', padding: '8px', borderRadius: '10px' }}><User size={18} color="#0056b3"/></div>
                                <div>
                                    <div style={{ fontWeight: 800 }}>{p.prenom} {p.nom}</div>
                                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(p.date_post).toLocaleString()}</div>
                                </div>
                            </div>
                            <span style={{ fontSize: '10px', background: '#0056b3', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontWeight: 800 }}>{p.role}</span>
                        </div>
                        <div style={{ color: '#1e293b', lineHeight: 1.6 }}>{p.message}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Forum;
