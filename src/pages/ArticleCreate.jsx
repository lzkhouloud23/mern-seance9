import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Architecture');
  const [contenu, setContenu] = useState('');
  const [ton, setTon] = useState('Académique');
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();

  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Saisissez d abord un titre.');
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (error) {
      setErreur(error.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!titre.trim() || !contenu.trim()) return setErreur('Titre et contenu sont requis.');
    try {
      setErreur('');
      await api.post('/articles', { titre, categorie, contenu });
      navigate('/articles');
    } catch (error) {
      setErreur(error.response?.data?.message || 'Unable to publish article.');
    }
  };

  return <div>
    <h2>Publier un nouvel article</h2>
    {erreur && <p role="alert" className="error-message">{erreur}</p>}
    <form onSubmit={handleSubmit}>
      <div><label>Titre<input type="text" value={titre} onChange={(event) => setTitre(event.target.value)} required /></label></div>
      <div><label>Ton<select value={ton} onChange={(event) => setTon(event.target.value)}>
        <option value="Académique">Académique</option>
        <option value="Vulgarisation">Vulgarisation</option>
        <option value="Synthétique">Synthétique</option>
      </select></label></div>
      <button type="button" onClick={handleGenererIA} disabled={loadingAI}>{loadingAI ? 'Generation Gemini...' : 'Generer brouillon (Gemini)'}</button>
      <div><label>Categorie<select value={categorie} onChange={(event) => setCategorie(event.target.value)}>
        <option value="Architecture">Architecture</option><option value="Technologie">Technologie</option><option value="Science">Science</option>
      </select></label></div>
      <div><label>Contenu<textarea value={contenu} onChange={(event) => setContenu(event.target.value)} required rows="12" /></label></div>
      <button type="submit">Publier l'article</button>
    </form>
  </div>;
}
