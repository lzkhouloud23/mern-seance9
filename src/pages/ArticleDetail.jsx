import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingAI, setLoadingAI] = useState(false);
  const [synthese, setSynthese] = useState(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/articles/${id}`)
      .then((res) => { if (active) setArticle(res.data); })
      .catch(() => { if (active) setArticle(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const handleResumer = async () => {
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data);
    } catch (error) {
      setErreur(error.response?.data?.message || 'Unable to summarize article.');
    } finally { setLoadingAI(false); }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (error) {
      setErreur(error.response?.data?.message || 'Unable to delete article.');
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!article) return <p>Article not found. <Link to="/articles">Retour aux articles</Link></p>;

  return <article style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
    <span className="badge">{article.categorie}</span>
    <h1>{article.titre}</h1>
    <p>{article.contenu}</p>
    <p>Author: {article.auteur || 'Etudiant Polytech'}</p>
    <button type="button" onClick={handleResumer} disabled={loadingAI}>{loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}</button>
    {erreur && <p role="alert" className="error-message">{erreur}</p>}
    {synthese && <section><h2>Synthese Express</h2><p>Temps de lecture: {synthese.tempsLecture} min</p><ul>{synthese.points.map((point, index) => <li key={index}>{point}</li>)}</ul></section>}
    {user && <button type="button" onClick={handleDelete}>Delete (JWT)</button>}
    <p><Link to="/articles">Retour aux articles</Link></p>
  </article>;
}
