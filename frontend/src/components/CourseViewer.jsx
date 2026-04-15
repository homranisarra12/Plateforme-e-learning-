import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const CourseViewer = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('cours');
    const [qi, setQi] = useState(0);
    const [ans, setAns] = useState(null);
    const [score, setScore] = useState(0);
    const [done, setDone] = useState(false);
    const [fi, setFi] = useState(0);
    const [flip, setFlip] = useState(false);

    useEffect(() => {
        axios.get(`http://localhost:3000/api/courses/${courseId}`)
            .then(r => setData(r.data)).catch(console.error).finally(()=>setLoading(false));
    }, [courseId]);

    // Track progress when switching tabs
    useEffect(() => {
        if (!data) return;
        const pct = tab==='cours'?30 : tab==='quiz'&&done?100 : tab==='flashcards'?60 : 30;
        axios.post('http://localhost:3000/api/progress', { course_id: courseId, progression_pct: pct }).catch(()=>{});
    }, [tab, done, data]);

    if (loading) return (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'calc(100vh - 64px)', background:'#070d1f' }}>
            <div style={{ textAlign:'center' }}>
                <div style={{ width:44, height:44, border:'3px solid rgba(0,120,255,0.15)', borderTopColor:'#0070FF', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 14px' }}/>
                <p style={{ color:'rgba(255,255,255,0.3)', fontSize:14, fontFamily:"'DM Sans',sans-serif" }}>Chargement du module...</p>
            </div>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    );

    if (!data) return (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'calc(100vh - 64px)', background:'#070d1f' }}>
            <div style={{ textAlign:'center' }}>
                <p style={{ color:'rgba(255,255,255,0.3)', fontFamily:"'DM Sans',sans-serif" }}>Cours introuvable</p>
                <button onClick={()=>navigate('/')} style={{ marginTop:12, padding:'10px 20px', background:'rgba(0,120,255,0.15)', border:'1px solid rgba(0,120,255,0.3)', borderRadius:10, color:'#60a5fa', cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>Retour</button>
            </div>
        </div>
    );

    const quizzes = data.quizzes || [];
    const flashcards = data.flashcards || [];
    const cq = quizzes[qi];

    const handleAns = opt => {
        if (ans) return;
        setAns(opt);
        if (opt === cq.bonne_reponse) setScore(s=>s+1);
    };

    const tabs = [
        { id:'cours', label:'📖 Cours' },
        { id:'quiz', label:`🎯 Quiz (${quizzes.length})` },
        { id:'flashcards', label:`🃏 Flashcards (${flashcards.length})` },
    ];

    return (
        <div style={{ minHeight:'calc(100vh - 64px)', background:'#070d1f', fontFamily:"'DM Sans',sans-serif", padding:'28px 24px' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Syne:wght@700;800&display=swap');
                @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
                .vc{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:18px;padding:26px;animation:fadeUp .35s ease}
                .prose h1,.prose h2,.prose h3{color:#e8eef8;font-family:'Syne',sans-serif;font-weight:700;margin:1.4em 0 0.6em;line-height:1.3}
                .prose h1{font-size:22px}.prose h2{font-size:18px}.prose h3{font-size:16px}
                .prose p{color:rgba(200,215,235,0.78);line-height:1.8;margin:0 0 1em}
                .prose ul,.prose ol{color:rgba(200,215,235,0.7);padding-left:1.4em;margin:0 0 1em}
                .prose li{margin-bottom:6px;line-height:1.6}
                .prose strong{color:#e8eef8}
                .prose code{background:rgba(0,120,255,0.12);color:#7dd3fc;padding:2px 7px;border-radius:5px;font-size:13px}
                .prose pre{background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:16px;overflow-x:auto}
                .prose pre code{background:none;color:rgba(200,215,235,0.8);padding:0}
                .prose blockquote{border-left:3px solid rgba(0,120,255,0.4);padding-left:16px;margin:0 0 1em;color:rgba(200,215,235,0.5)}
                .prose hr{border:none;border-top:1px solid rgba(255,255,255,0.07);margin:2em 0}
                .ans-btn{width:100%;padding:12px 16px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);border-radius:11px;color:rgba(200,215,235,0.8);text-align:left;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;transition:all .2s;display:flex;align-items:center;gap:12px}
                .ans-btn:hover:not(:disabled){background:rgba(0,120,255,0.07);border-color:rgba(0,120,255,0.25)}
            `}</style>

            <div style={{ maxWidth:860, margin:'0 auto' }}>
                {/* Header */}
                <div className="vc" style={{ marginBottom:16 }}>
                    <button onClick={()=>navigate('/')} style={{ background:'none', border:'none', color:'rgba(255,255,255,0.25)', cursor:'pointer', fontSize:13, padding:0, marginBottom:14, fontFamily:"'DM Sans',sans-serif" }}>← Retour au catalogue</button>
                    <h1 style={{ color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:24, margin:'0 0 8px', letterSpacing:'-0.5px' }}>{data.titre}</h1>
                    <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                        {data.domaine && <span style={{ background:'rgba(0,120,255,0.1)', border:'1px solid rgba(0,120,255,0.2)', borderRadius:7, padding:'3px 11px', color:'#60a5fa', fontSize:11, fontWeight:600 }}>{data.domaine}</span>}
                        {data.niveau && <span style={{ background:'rgba(52,211,153,0.08)', border:'1px solid rgba(52,211,153,0.2)', borderRadius:7, padding:'3px 11px', color:'#34d399', fontSize:11, fontWeight:600 }}>{data.niveau}</span>}
                        <span style={{ color:'rgba(255,255,255,0.18)', fontSize:12 }}>BT Académie Digitale</span>
                    </div>
                    {data.summary && <p style={{ color:'rgba(200,215,235,0.4)', fontSize:13, margin:'14px 0 0', lineHeight:1.6, paddingTop:14, borderTop:'1px solid rgba(255,255,255,0.05)' }}>{data.summary}</p>}
                </div>

                {/* Tabs */}
                <div style={{ display:'flex', gap:4, background:'rgba(0,0,0,0.35)', borderRadius:13, padding:4, marginBottom:16, border:'1px solid rgba(255,255,255,0.05)' }}>
                    {tabs.map(t => (
                        <button key={t.id} onClick={()=>setTab(t.id)} style={{ flex:1, padding:10, border:'none', borderRadius:10, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:600, fontSize:13, transition:'all .2s', background:tab===t.id?'rgba(0,120,255,0.18)':'transparent', color:tab===t.id?'#60a5fa':'rgba(255,255,255,0.28)', boxShadow:tab===t.id?'0 0 14px rgba(0,100,255,0.18)':'none' }}>
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* COURS */}
                {tab==='cours' && (
                    <div className="vc">
                        <div className="prose">
                            {data.cours_markdown
                                ? <ReactMarkdown>{data.cours_markdown}</ReactMarkdown>
                                : <p style={{ color:'rgba(255,255,255,0.2)', textAlign:'center', padding:'40px 0' }}>Contenu non disponible</p>
                            }
                        </div>
                        {data.code_mermaid && (
                            <div style={{ marginTop:24, padding:'16px 20px', background:'rgba(0,120,255,0.06)', border:'1px solid rgba(0,120,255,0.15)', borderRadius:12 }}>
                                <div style={{ color:'#60a5fa', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.8px', marginBottom:10 }}>Schéma de flux</div>
                                <pre style={{ color:'rgba(200,215,235,0.7)', fontSize:12, lineHeight:1.7, margin:0, whiteSpace:'pre-wrap', fontFamily:'monospace' }}>{data.code_mermaid}</pre>
                            </div>
                        )}
                    </div>
                )}

                {/* QUIZ */}
                {tab==='quiz' && (
                    <div className="vc">
                        {quizzes.length===0 ? (
                            <p style={{ color:'rgba(255,255,255,0.2)', textAlign:'center', padding:'60px 0' }}>Aucun quiz disponible</p>
                        ) : done ? (
                            <div style={{ textAlign:'center', padding:'20px 0' }}>
                                <div style={{ fontSize:52, marginBottom:14 }}>{score>=quizzes.length*.7?'🏆':'📚'}</div>
                                <h3 style={{ color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:22, margin:'0 0 8px' }}>Quiz terminé !</h3>
                                <div style={{ color:'#60a5fa', fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:46, margin:'10px 0' }}>
                                    {score}<span style={{ color:'rgba(255,255,255,0.2)', fontSize:22 }}>/{quizzes.length}</span>
                                </div>
                                <p style={{ color:'rgba(255,255,255,0.3)', fontSize:14, margin:'0 0 20px' }}>
                                    {score>=quizzes.length*.7?'Excellent travail !':'Continuez à réviser.'}
                                </p>
                                <button onClick={()=>{setQi(0);setAns(null);setScore(0);setDone(false)}}
                                    style={{ padding:'12px 28px', background:'linear-gradient(135deg,#0040B0,#0070FF)', border:'none', borderRadius:11, color:'#fff', fontFamily:"'DM Sans',sans-serif", fontWeight:700, cursor:'pointer' }}>
                                    Recommencer
                                </button>
                            </div>
                        ) : (
                            <div>
                                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:22 }}>
                                    <div style={{ flex:1, height:3, background:'rgba(255,255,255,0.05)', borderRadius:2 }}>
                                        <div style={{ width:`${(qi/quizzes.length)*100}%`, height:'100%', background:'linear-gradient(90deg,#0040B0,#0070FF)', borderRadius:2, transition:'width .3s' }}/>
                                    </div>
                                    <span style={{ color:'rgba(255,255,255,0.25)', fontSize:12, flexShrink:0 }}>{qi+1}/{quizzes.length}</span>
                                </div>
                                <h3 style={{ color:'#e8eef8', fontSize:16, fontWeight:600, lineHeight:1.5, marginBottom:18 }}>{cq.question}</h3>
                                <div style={{ display:'flex', flexDirection:'column', gap:9, marginBottom:18 }}>
                                    {(typeof cq.options==='string'?JSON.parse(cq.options):cq.options||[]).map((opt,i) => {
                                        const correct = cq.bonne_reponse;
                                        let bg='rgba(255,255,255,0.03)',bc='rgba(255,255,255,0.07)',col='rgba(200,215,235,0.8)';
                                        if(ans){
                                            if(opt===correct){bg='rgba(0,200,100,0.1)';bc='rgba(0,200,100,0.3)';col='#34d399';}
                                            else if(opt===ans){bg='rgba(255,60,60,0.1)';bc='rgba(255,60,60,0.3)';col='#ff6b6b';}
                                            else{bg='rgba(255,255,255,0.01)';col='rgba(255,255,255,0.2)';}
                                        }
                                        return (
                                            <button key={i} onClick={()=>handleAns(opt)} disabled={!!ans} className="ans-btn"
                                                style={{background:bg,borderColor:bc,color:col,cursor:ans?'default':'pointer'}}>
                                                <span style={{width:26,height:26,borderRadius:7,background:'rgba(255,255,255,0.05)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,flexShrink:0}}>
                                                    {String.fromCharCode(65+i)}
                                                </span>
                                                {opt}
                                            </button>
                                        );
                                    })}
                                </div>
                                {ans && cq.explanation && (
                                    <div style={{ padding:'11px 14px', background:'rgba(0,120,255,0.07)', border:'1px solid rgba(0,120,255,0.18)', borderRadius:11, color:'rgba(200,220,255,0.65)', fontSize:13, lineHeight:1.6, marginBottom:14 }}>
                                        <strong style={{color:'#60a5fa'}}>Explication : </strong>{cq.explanation}
                                    </div>
                                )}
                                {ans && (
                                    <button onClick={()=>{if(qi+1>=quizzes.length)setDone(true);else{setQi(i=>i+1);setAns(null);}}}
                                        style={{width:'100%',padding:13,background:'linear-gradient(135deg,#0040B0,#0070FF)',border:'none',borderRadius:11,color:'#fff',fontFamily:"'DM Sans',sans-serif",fontWeight:700,cursor:'pointer',fontSize:14}}>
                                        {qi+1>=quizzes.length?'Voir les résultats':'Question suivante →'}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* FLASHCARDS */}
                {tab==='flashcards' && (
                    <div className="vc">
                        {flashcards.length===0 ? (
                            <p style={{ color:'rgba(255,255,255,0.2)', textAlign:'center', padding:'60px 0' }}>Aucune flashcard disponible</p>
                        ) : (
                            <div>
                                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:16, alignItems:'center' }}>
                                    <span style={{ color:'rgba(255,255,255,0.25)', fontSize:13 }}>{fi+1} / {flashcards.length}</span>
                                    <span style={{ color:'rgba(255,255,255,0.18)', fontSize:12 }}>Cliquez pour révéler</span>
                                </div>
                                <div onClick={()=>setFlip(f=>!f)} style={{ minHeight:220, borderRadius:15, padding:'28px 24px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', textAlign:'center', cursor:'pointer', transition:'all .3s',
                                    background:flip?'linear-gradient(135deg,rgba(0,64,176,0.3),rgba(0,112,255,0.15))':'rgba(255,255,255,0.03)',
                                    border:`1px solid ${flip?'rgba(0,120,255,0.3)':'rgba(255,255,255,0.07)'}`,
                                    boxShadow:flip?'0 0 28px rgba(0,100,255,0.14)':'none'
                                }}>
                                    <div style={{ color:flip?'rgba(100,180,255,0.55)':'rgba(255,255,255,0.2)', fontSize:10, fontWeight:700, textTransform:'uppercase', letterSpacing:'1px', marginBottom:14 }}>
                                        {flip?'RÉPONSE':'QUESTION'}
                                    </div>
                                    <p style={{ color:flip?'#e8eef8':'rgba(200,215,235,0.78)', fontSize:16, fontWeight:500, lineHeight:1.6, margin:0 }}>
                                        {flip
                                            ? (flashcards[fi].verso || flashcards[fi].reponse || flashcards[fi].back || '')
                                            : (flashcards[fi].recto || flashcards[fi].question || flashcards[fi].front || '')}
                                    </p>
                                </div>
                                <div style={{ display:'flex', gap:10, marginTop:14 }}>
                                    <button onClick={()=>{setFi(i=>Math.max(0,i-1));setFlip(false)}} disabled={fi===0}
                                        style={{ flex:1, padding:11, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:11, color:'rgba(255,255,255,0.35)', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", opacity:fi===0?.3:1 }}>←</button>
                                    <button onClick={()=>setFlip(f=>!f)}
                                        style={{ flex:2, padding:11, background:'rgba(0,120,255,0.08)', border:'1px solid rgba(0,120,255,0.2)', borderRadius:11, color:'#60a5fa', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", fontWeight:600 }}>Retourner</button>
                                    <button onClick={()=>{setFi(i=>Math.min(flashcards.length-1,i+1));setFlip(false)}} disabled={fi===flashcards.length-1}
                                        style={{ flex:1, padding:11, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:11, color:'rgba(255,255,255,0.35)', cursor:'pointer', fontFamily:"'DM Sans',sans-serif", opacity:fi===flashcards.length-1?.3:1 }}>→</button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default CourseViewer;