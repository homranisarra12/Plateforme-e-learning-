import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Layers, BookOpen, CheckCircle } from 'lucide-react';

const Flashcard = ({ card }) => {
  const [flipped, setFlipped] = useState(false);
  return (
    <div onClick={() => setFlipped(!flipped)} style={{ height: '160px', cursor: 'pointer', perspective: '1000px', marginBottom: '1rem' }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', transition: '0.6s', transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : '' }}>
        <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', background: '#f8fafc', border: '2px solid #e2e8f0', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', fontWeight: 'bold', color: '#0056b3', textAlign: 'center' }}>{card.front}</div>
        <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: '#0056b3', color: 'white', borderRadius: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', textAlign: 'center' }}>{card.back}</div>
      </div>
    </div>
  );
};

export default function CourseViewer({ course }) {
  const [tab, setTab] = useState('lesson');
  if (!course) return <div style={{ padding: '3rem', textAlign: 'center' }}>Chargement du module...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 2rem' }}>
      <header style={{ background: 'linear-gradient(135deg, #0056b3 0%, #002d5e 100%)', padding: '3rem', borderRadius: '1.5rem', color: 'white', marginBottom: '2rem', boxShadow: '0 10px 30px rgba(0,86,179,0.2)' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '1rem' }}>{course.titre}</h1>
        <p style={{ opacity: 0.9 }}>{course.summary}</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem' }}>
        <main>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
            <button onClick={() => setTab('lesson')} style={{ flex: 1, padding: '1rem', border: 'none', borderRadius: '0.8rem', fontWeight: 'bold', cursor: 'pointer', background: tab === 'lesson' ? '#0056b3' : 'white', color: tab === 'lesson' ? 'white' : '#64748b' }}>📖 Contenu</button>
            <button onClick={() => setTab('quiz')} style={{ flex: 1, padding: '1rem', border: 'none', borderRadius: '0.8rem', fontWeight: 'bold', cursor: 'pointer', background: tab === 'quiz' ? '#0056b3' : 'white', color: tab === 'quiz' ? 'white' : '#64748b' }}>🎯 Quiz</button>
          </div>
          <div style={{ background: 'white', padding: '2.5rem', borderRadius: '1.2rem', boxShadow: '0 5px 25px rgba(0,0,0,0.05)' }}>
            {tab === 'lesson' ? (
              <div className="prose">
                <ReactMarkdown>{course.cours_markdown}</ReactMarkdown>
                {course.mermaid_schema && (
                  <div style={{ marginTop: '2rem', padding: '1.5rem', background: '#f0f7ff', borderLeft: '5px solid #0056b3', borderRadius: '8px' }}>
                    <h4 style={{ color: '#0056b3', marginTop: 0 }}>Schéma de Flux</h4>
                    <pre style={{ fontSize: '0.8rem' }}>{course.mermaid_schema}</pre>
                  </div>
                )}
              </div>
            ) : <p>Quiz disponible après lecture complète.</p>}
          </div>
        </main>
        <aside>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}><Layers size={20} color="#0056b3"/> Flashcards</h3>
          {JSON.parse(course.flashcards || "[]").map((fc, i) => <Flashcard key={i} card={fc} />)}
        </aside>
      </div>
    </div>
  );
}