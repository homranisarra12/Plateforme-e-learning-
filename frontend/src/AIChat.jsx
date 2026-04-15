import React, { useState, useRef, useEffect } from 'react';

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Bonjour ! Je suis l'assistant IA de la Banque de Tunisie. Comment puis-je vous aider aujourd'hui ?", isBot: true }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { text: input, isBot: false };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsTyping(true);
    
    // Simulation d'une réponse IA basée sur le contexte bancaire BT
    setTimeout(() => {
      let botResponse = "Désolé, je ne peux répondre qu'aux questions relatives aux procédures bancaires de la BT.";
      
      const lowerInput = currentInput.toLowerCase();
      if (lowerInput.includes('compte') || lowerInput.includes('ouverture')) {
        botResponse = "Pour ouvrir un compte à la Banque de Tunisie, le client doit fournir une pièce d'identité valide et un justificatif de domicile. Les résidents à l'étranger ont des conditions spécifiques.";
      } else if (lowerInput.includes('crédit') || lowerInput.includes('prêt')) {
        botResponse = "La BT propose plusieurs gammes de crédits : crédits à la consommation, crédits immobiliers et crédits d'investissement pour les entreprises. Le taux dépend du profil de risque.";
      } else if (lowerInput.includes('sécurité') || lowerInput.includes('mot de passe')) {
        botResponse = "La sécurité est notre priorité. Ne communiquez jamais votre code confidentiel. En cas de perte, contactez immédiatement votre agence BT pour faire opposition.";
      }

      setMessages(prev => [...prev, { text: botResponse, isBot: true }]);
      setIsTyping(false);
    }, 1500);
  };

  const inputStyle = {
    backgroundColor: '#1e293b',
    border: '1px solid #334155',
    color: 'white',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    flex: 1,
    fontSize: '0.9rem',
    outline: 'none'
  };

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, fontFamily: "'DM Sans', sans-serif" }}>
      {isOpen ? (
        <div className="bt-card" style={{ 
          width: '380px', 
          height: '550px', 
          display: 'flex', 
          flexDirection: 'column', 
          border: '1px solid var(--gold)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
          padding: 0,
          overflow: 'hidden',
          animation: 'slideUp 0.3s ease'
        }}>
          {/* Header */}
          <div style={{ 
            backgroundColor: '#0f172a', 
            padding: '1.2rem', 
            borderBottom: '1px solid var(--gold)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: '10px', height: '10px', backgroundColor: '#10b981', borderRadius: '50%' }}></div>
              <span style={{ fontWeight: 'bold', color: 'var(--gold)', letterSpacing: '1px' }}>ASSISTANT IA BT</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              style={{ background: 'none', border: 'none', color: 'var(--text-gray)', cursor: 'pointer', fontSize: '1.5rem' }}
            >
              ×
            </button>
          </div>

          {/* Messages Area */}
          <div style={{ 
            flex: 1, 
            overflowY: 'auto', 
            padding: '1.5rem', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '1rem',
            backgroundColor: 'rgba(7, 13, 31, 0.95)'
          }}>
            {messages.map((m, i) => (
              <div 
                key={i} 
                style={{ 
                  alignSelf: m.isBot ? 'flex-start' : 'flex-end', 
                  backgroundColor: m.isBot ? '#1e293b' : 'var(--bt-blue)', 
                  color: 'white',
                  padding: '0.8rem 1rem', 
                  borderRadius: m.isBot ? '0 1rem 1rem 1rem' : '1rem 1rem 0 1rem', 
                  maxWidth: '85%', 
                  fontSize: '0.9rem',
                  lineHeight: '1.5',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                }}
              >
                {m.text}
              </div>
            ))}
            {isTyping && (
              <div style={{ alignSelf: 'flex-start', backgroundColor: '#1e293b', padding: '0.8rem 1rem', borderRadius: '0 1rem 1rem 1rem', fontSize: '0.8rem', color: 'var(--text-gray)' }}>
                L'IA réfléchit...
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer / Input */}
          <form 
            onSubmit={handleSend}
            style={{ 
              padding: '1.2rem', 
              backgroundColor: '#0f172a', 
              borderTop: '1px solid #1e293b',
              display: 'flex',
              gap: '0.75rem'
            }}
          >
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              style={inputStyle} 
              placeholder="Posez votre question..." 
            />
            <button 
              type="submit"
              className="bt-button" 
              style={{ padding: '0 1.2rem', borderRadius: '0.5rem' }}
            >
              ➔
            </button>
          </form>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)} 
          className="bt-button" 
          style={{ 
            borderRadius: '50%', 
            width: '70px', 
            height: '70px', 
            fontSize: '1.8rem', 
            boxShadow: '0 5px 25px rgba(212, 175, 55, 0.4)', 
            border: '2px solid var(--gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.3s ease'
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          🤖
        </button>
      )}

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
    </div>
  );
}
