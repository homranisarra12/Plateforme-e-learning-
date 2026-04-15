import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { 
    Upload, FileText, CheckCircle, AlertCircle, Loader2, 
    ArrowRight, X, Plus, Edit3, Type, Save
} from 'lucide-react';

const CourseUploadForm = () => {
    const navigate = useNavigate();
    
    // États de base
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [newCategory, setNewCategory] = useState('');
    const [isAddingNew, setIsAddingNew] = useState(false);
    
    // États du flux
    const [inputType, setInputType] = useState('file'); // 'file' ou 'text'
    const [file, setFile] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const [manualText, setManualText] = useState('');
    
    const [step, setStep] = useState(1); // 1: Saisie, 2: Validation, 3: Succès
    const [extractedText, setExtractedText] = useState("");
    const [sourceUrl, setSourceUrl] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [uploading, setUploading] = useState(false);
    const [status, setStatus] = useState('');
    const [error, setError] = useState(null);
    const [resultData, setResultData] = useState(null);

    const categories = ['Crédit', 'Monétique', 'Risque', 'Épargne', 'Conformité'];

    // ÉTAPE 1 -> ÉTAPE 2 : Extraction ou Saisie directe
    const handleInitialSubmit = async (e) => {
        e.preventDefault();
        const finalCategory = isAddingNew ? newCategory : category;
        
        if (!title || !finalCategory) {
            setError('Veuillez renseigner un titre et une catégorie.');
            return;
        }

        if (inputType === 'file' && !file) {
            setError('Veuillez sélectionner un fichier.');
            return;
        }

        if (inputType === 'text' && manualText.length < 50) {
            setError('Le texte doit contenir au moins 50 caractères.');
            return;
        }

        setUploading(true);
        setError(null);

        const config = {
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        };

        try {
            // Upload de l'image de couverture si présente
            if (imageFile) {
                setStatus('Upload de l\'image de couverture...');
                const imgData = new FormData();
                imgData.append('image', imageFile);
                const imgRes = await axios.post('http://localhost:3000/api/courses/upload-cover', imgData, config);
                setImageUrl(imgRes.data.imageUrl);
            }

            if (inputType === 'file') {
                setStatus('Extraction du texte depuis le document...');
                const formData = new FormData();
                formData.append('courseFile', file);
                const response = await axios.post('http://localhost:3000/api/courses/extract', formData, config);
                setExtractedText(response.data.extractedText);
                setSourceUrl(response.data.sourceUrl);
                setStep(2);
            } else {
                // Mode texte direct
                setExtractedText(manualText);
                setStep(2);
            }
        } catch (err) {
            setError(err.response?.data?.error || "Une erreur est survenue lors de l'initialisation.");
        } finally {
            setUploading(false);
        }
    };

    // ÉTAPE 2 -> ÉTAPE 3 : Génération finale par l'IA
    const handleGenerateFinal = async () => {
        if (extractedText.length < 50) {
            setError("Le texte à valider est trop court.");
            return;
        }

        setUploading(true);
        setError(null);
        setStatus('L\'IA génère votre cours (Markdown, Quiz, Flashcards)...');

        try {
            const finalCategory = isAddingNew ? newCategory : category;
            const config = {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            };
            const response = await axios.post('http://localhost:3000/api/courses/generate-final', {
                text: extractedText,
                titre: title,
                category: finalCategory,
                domaine: finalCategory,
                fileName: file?.name || "Saisie Manuelle",
                imageUrl: imageUrl,
                sourceUrl: sourceUrl
            }, config);
            
            setStatus('Sauvegarde en base de données BT...');
            setResultData(response.data);
            setStep(3);
            
            // Redirection automatique après un court délai
            setTimeout(() => {
                navigate(`/course/${response.data.courseId}`);
            }, 2000);

        } catch (err) {
            setError(err.response?.data?.error || "L'IA a rencontré un problème. Essayez de simplifier le texte.");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div style={containerStyle} className="animate-fade-in">
            {/* Stepper Progress Bar */}
            <div style={stepperContainer}>
                {[1, 2, 3].map(i => (
                    <div key={i} style={stepItem}>
                        <div style={stepCircle(step >= i)}>
                            {step > i ? <CheckCircle size={20} /> : i}
                        </div>
                        <span style={stepLabel(step >= i)}>
                            {i === 1 ? 'Configuration' : i === 2 ? 'Validation' : 'Finalisation'}
                        </span>
                        {i < 3 && <div style={stepLine(step > i)}></div>}
                    </div>
                ))}
            </div>

            <div style={cardStyle}>
                {error && (
                    <div style={errorBanner}>
                        <AlertCircle size={20} />
                        <span>{error}</span>
                        <button onClick={() => setError(null)} style={closeError}><X size={16} /></button>
                    </div>
                )}

                {/* ÉTAPE 1 : CONFIGURATION ET SOURCE */}
                {step === 1 && (
                    <div style={stepContent}>
                        <div style={headerText}>
                            <h2 style={titleStyle}>Créer un nouveau module</h2>
                            <p style={subtitleStyle}>Importez vos supports ou saisissez du texte pour que l'IA BT génère votre espace de formation.</p>
                        </div>

                        <form onSubmit={handleInitialSubmit} style={formStyle}>
                            <div style={inputRow}>
                                <div style={inputGroup}>
                                    <label style={labelStyle}>Titre du Module</label>
                                    <input 
                                        type="text" 
                                        value={title} 
                                        onChange={(e) => setTitle(e.target.value)} 
                                        placeholder="Ex: Procédures de Crédit BT" 
                                        style={inputStyle}
                                        required 
                                    />
                                </div>
                                <div style={inputGroup}>
                                    <label style={labelStyle}>Catégorie</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {!isAddingNew ? (
                                            <>
                                                <select value={category} onChange={(e) => setCategory(e.target.value)} style={selectStyle} required>
                                                    <option value="">Sélectionner...</option>
                                                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                                </select>
                                                <button type="button" onClick={() => setIsAddingNew(true)} style={addBtn}><Plus size={20} /></button>
                                            </>
                                        ) : (
                                            <>
                                                <input type="text" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="Nom..." style={inputStyle} autoFocus />
                                                <button type="button" onClick={() => setIsAddingNew(false)} style={cancelBtn}><X size={20} /></button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div style={inputGroup}>
                                <label style={labelStyle}>Image de Couverture (Optionnel)</label>
                                <div style={imageUploadRow}>
                                    <input 
                                        type="file" 
                                        accept="image/*" 
                                        onChange={(e) => setImageFile(e.target.files[0])} 
                                        style={imageFileInput} 
                                        id="coverImage"
                                    />
                                    <label htmlFor="coverImage" style={imageFileLabel}>
                                        {imageFile ? (
                                            <div style={imagePreviewWrapper}>
                                                <img src={URL.createObjectURL(imageFile)} alt="Preview" style={imagePreview} />
                                                <span style={imageFileName}>{imageFile.name}</span>
                                            </div>
                                        ) : (
                                            <>
                                                <Upload size={18} />
                                                <span>Choisir une image...</span>
                                            </>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <div style={modeToggleContainer}>
                                <button type="button" onClick={() => setInputType('file')} style={toggleBtn(inputType === 'file')}>
                                    <Upload size={18} /> Upload de Fichier
                                </button>
                                <button type="button" onClick={() => setInputType('text')} style={toggleBtn(inputType === 'text')}>
                                    <Type size={18} /> Saisie de Texte
                                </button>
                            </div>

                            {inputType === 'file' ? (
                                <div style={dropzoneStyle(!!file)}>
                                    <input type="file" onChange={(e) => setFile(e.target.files[0])} style={fileInput} />
                                    <Upload size={40} color={file ? '#0056b3' : '#cbd5e1'} />
                                    <div style={dropzoneText}>
                                        {file ? <strong style={{color: '#0056b3'}}>{file.name}</strong> : "Sélectionner un PPTX ou PDF"}
                                    </div>
                                </div>
                            ) : (
                                <textarea 
                                    value={manualText} 
                                    onChange={(e) => setManualText(e.target.value)} 
                                    placeholder="Collez ici le texte de votre cours..." 
                                    style={manualTextarea}
                                />
                            )}

                            <button type="submit" disabled={uploading} className="btn-cta" style={mainBtn}>
                                {uploading ? <><Loader2 className="animate-spin" /> {status}</> : <><ArrowRight size={20} /> CONTINUER VERS LA VALIDATION</>}
                            </button>
                        </form>
                    </div>
                )}

                {/* ÉTAPE 2 : VALIDATION ET ÉDITION DU TEXTE */}
                {step === 2 && (
                    <div style={stepContent}>
                        <div style={headerText}>
                            <h2 style={titleStyle}>Espace de Validation</h2>
                            <p style={subtitleStyle}>Vérifiez le contenu ci-dessous. Vous pouvez l'éditer pour corriger des erreurs avant la génération finale.</p>
                        </div>
                        
                        <div style={editAreaContainer}>
                            <div style={editHeader}>
                                <Edit3 size={18} /> <span>ÉDITEUR DE CONTENU SOURCE</span>
                                <span style={charCount}>{extractedText.length} caractères</span>
                            </div>
                            <textarea 
                                value={extractedText} 
                                onChange={(e) => setExtractedText(e.target.value)}
                                style={validationTextarea}
                            />
                        </div>

                        <div style={buttonRow}>
                            <button onClick={() => setStep(1)} style={secondaryBtn}>Retour</button>
                            <button onClick={handleGenerateFinal} disabled={uploading} className="btn-cta" style={{ ...mainBtn, flex: 2 }}>
                                {uploading ? <><Loader2 className="animate-spin" /> {status}</> : <><Save size={20} /> GÉNÉRER LE MODULE COMPLET</>}
                            </button>
                        </div>
                    </div>
                )}

                {/* ÉTAPE 3 : RÉSULTAT ET REDIRECTION */}
                {step === 3 && (
                    <div style={successContent}>
                        <div style={successIconWrapper}>
                            <CheckCircle size={80} color="#10b981" />
                        </div>
                        <h2 style={titleStyle}>Module généré avec succès !</h2>
                        <p style={subtitleStyle}>Veuillez patienter, vous allez être redirigé vers votre nouvel espace de formation.</p>
                        
                        <div style={loaderContainer}>
                            <div style={miniSpinner}></div>
                            <span>Redirection en cours...</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- STYLES ---

const containerStyle = { maxWidth: '900px', margin: '40px auto', padding: '0 20px' };
const stepperContainer = { display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: '40px', gap: '15px' };
const stepItem = { display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' };
const stepCircle = (active) => ({
    width: '40px', height: '40px', borderRadius: '50%', background: active ? '#0056b3' : '#e2e8f0',
    color: active ? '#fff' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 800, fontSize: '15px', transition: 'all 0.3s'
});
const stepLabel = (active) => ({ fontSize: '14px', fontWeight: 700, color: active ? '#0056b3' : '#94a3b8' });
const stepLine = (active) => ({ width: '50px', height: '3px', background: active ? '#0056b3' : '#e2e8f0', borderRadius: '2px' });

const cardStyle = { background: '#fff', borderRadius: '35px', padding: '45px', border: '1px solid #e2e8f0', boxShadow: '0 15px 35px rgba(0,0,0,0.05)' };
const headerText = { marginBottom: '35px', textAlign: 'center' };
const titleStyle = { fontSize: '30px', fontWeight: 900, color: '#0f172a', marginBottom: '10px', letterSpacing: '-1px' };
const subtitleStyle = { fontSize: '16px', color: '#64748b', fontWeight: 500, lineHeight: 1.5 };

const formStyle = { display: 'flex', flexDirection: 'column', gap: '25px' };
const inputRow = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' };
const inputGroup = { display: 'flex', flexDirection: 'column', gap: '8px' };
const labelStyle = { fontSize: '12px', fontWeight: 900, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '1px' };
const inputStyle = { padding: '16px 20px', borderRadius: '14px', border: '2px solid #f1f5f9', background: '#f8fafc', outline: 'none', fontWeight: 600, fontSize: '15px' };
const selectStyle = { ...inputStyle, appearance: 'none' };
const addBtn = { background: '#eff6ff', border: 'none', borderRadius: '12px', color: '#0056b3', padding: '12px', cursor: 'pointer' };
const cancelBtn = { background: '#fef2f2', border: 'none', borderRadius: '12px', color: '#ef4444', padding: '12px', cursor: 'pointer' };

const modeToggleContainer = { display: 'flex', gap: '10px', marginBottom: '5px' };
const toggleBtn = (active) => ({
    flex: 1, padding: '14px', borderRadius: '14px', border: 'none', 
    background: active ? '#0056b3' : '#f1f5f9', color: active ? '#fff' : '#64748b',
    fontWeight: 800, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', transition: '0.2s'
});

const dropzoneStyle = (hasFile) => ({
    border: `2px dashed ${hasFile ? '#0056b3' : '#cbd5e1'}`, background: hasFile ? '#f0f7ff' : '#f8fafc',
    borderRadius: '24px', padding: '50px 20px', textAlign: 'center', cursor: 'pointer', position: 'relative'
});
const fileInput = { position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' };
const dropzoneText = { fontSize: '15px', fontWeight: 700, color: '#1e293b', marginTop: '15px' };
const manualTextarea = { width: '100%', height: '180px', padding: '20px', borderRadius: '20px', border: '2px solid #f1f5f9', background: '#f8fafc', outline: 'none', fontSize: '14px', fontWeight: 500, resize: 'none' };

const mainBtn = { padding: '20px', borderRadius: '18px', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', background: '#0056b3', boxShadow: '0 10px 20px rgba(0, 86, 179, 0.2)' };
const secondaryBtn = { padding: '16px 35px', borderRadius: '16px', background: '#f1f5f9', border: 'none', color: '#64748b', fontWeight: 800, cursor: 'pointer' };
const buttonRow = { display: 'flex', gap: '20px', marginTop: '20px' };

const editAreaContainer = { borderRadius: '24px', overflow: 'hidden', border: '2px solid #f1f5f9' };
const editHeader = { background: '#f8fafc', padding: '15px 25px', borderBottom: '2px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', fontWeight: 800, color: '#0056b3' };
const charCount = { marginLeft: 'auto', color: '#94a3b8' };
const validationTextarea = { width: '100%', height: '400px', padding: '25px', border: 'none', background: '#fff', outline: 'none', fontSize: '15px', lineHeight: 1.6, fontWeight: 500, resize: 'none', fontFamily: 'monospace' };

const errorBanner = { padding: '18px 25px', background: '#fef2f2', color: '#b91c1c', borderRadius: '18px', display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px', fontWeight: 700, fontSize: '14px' };
const closeError = { background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: 'auto' };

const successContent = { textAlign: 'center', padding: '40px 0' };
const successIconWrapper = { marginBottom: '30px' };
const loaderContainer = { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', marginTop: '40px', color: '#94a3b8', fontWeight: 700 };
const miniSpinner = { width: '24px', height: '24px', border: '3px solid #f1f5f9', borderTopColor: '#0056b3', borderRadius: '50%', animation: 'spin 1s linear infinite' };

const imageUploadRow = { marginTop: '5px', position: 'relative' };
const imageFileInput = { position: 'absolute', opacity: 0, width: 0, height: 0 };
const imageFileLabel = { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', background: '#f8fafc', border: '2px solid #f1f5f9', borderRadius: '14px', cursor: 'pointer', color: '#64748b', fontWeight: 700, fontSize: '14px', transition: '0.2s' };
const imagePreviewWrapper = { display: 'flex', alignItems: 'center', gap: '15px', width: '100%' };
const imagePreview = { width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', border: '2px solid #fff', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' };
const imageFileName = { color: '#0056b3', fontSize: '14px', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' };

const stepContent = { animation: 'fadeIn 0.5s ease-out' };

export default CourseUploadForm;
