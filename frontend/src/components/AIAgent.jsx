import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../AuthContext';
import { Send, Sparkles } from 'lucide-react';

const AIAgent = () => {
    const { token } = useAuth();
    const [messages, setMessages] = useState([{ role: 'bot', text: "Bonjour, je suis votre Expert BT. Comment puis-je vous aider aujourd'hui ?" }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef();

    useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const handleChat = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        const userMsg = input; setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:3000/api/ai/chat', { message: userMsg }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(prev => [...prev, { role: 'bot', text: res.data.reply }]);
        } catch (e) { 
            const errorMsg = e.response?.status === 429 
                ? "Le service est actuellement très sollicité. Veuillez patienter 15 secondes avant de poser une autre question."
                : "L'expert IA est momentanément indisponible.";
            setMessages(prev => [...prev, { role: 'bot', text: errorMsg }]); 
        }
        finally { setLoading(false); }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '40px auto', height: 'calc(100vh - 180px)', background: '#fff', borderRadius: '24px', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 40px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
            <div style={{ background: '#0056b3', padding: '20px 30px', color: '#fff', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <Sparkles size={24} />
                <div>
                    <div style={{ fontWeight: 800 }}>Assistant Expert BT</div>
                    <div style={{ fontSize: '11px', opacity: 0.8 }}>Disponible pour vos questions métiers</div>
                </div>
            </div>
            
            <div style={{ flex: 1, overflowY: 'auto', padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px', background: '#f8fafc' }}>
                {messages.map((m, i) => (
                    <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
                        <div style={{
                            padding: '15px 20px', borderRadius: '20px', fontSize: '15px', lineHeight: 1.5,
                            background: m.role === 'user' ? '#0056b3' : '#ffffff',
                            color: m.role === 'user' ? '#ffffff' : '#1e293b',
                            boxShadow: '0 2px 5px rgba(0,0,0,0.02)',
                            border: m.role === 'bot' ? '1px solid #e2e8f0' : 'none',
                            borderBottomRightRadius: m.role === 'user' ? '4px' : '20px',
                            borderBottomLeftRadius: m.role === 'bot' ? '4px' : '20px'
                        }}>
                            {m.text}
                        </div>
                    </div>
                ))}
                {loading && <div style={{ color: '#0056b3', fontWeight: 700, fontSize: '12px' }}>L'Expert BT analyse...</div>}
                <div ref={scrollRef} />
            </div>

            <form onSubmit={handleChat} style={{ padding: '20px', background: '#fff', display: 'flex', gap: '10px', borderTop: '1px solid #e2e8f0' }}>
                <input 
                    value={input} onChange={e => setInput(e.target.value)}
                    placeholder="Posez votre question (ex: Procédures crédit...)"
                    style={{ flex: 1, padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }}
                />
                <button type="submit" style={{ background: '#0056b3', color: '#fff', border: 'none', padding: '15px', borderRadius: '12px', cursor: 'pointer' }}>
                    <Send size={20}/>
                </button>
            </form>
        </div>
    );
};

export default AIAgent;
