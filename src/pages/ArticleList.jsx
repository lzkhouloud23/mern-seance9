import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleList() {
  // 1. Declare states
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 2. Fetch articles when component mounts
  useEffect(() => {
    async function fetchArticles() {
      try {
        setLoading(true);

        const res = await api.get('/articles');

        setArticles(res.data);
      } catch (err) {
        setError(
          'Unable to reach the Express server (port 5000).'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchArticles();
  }, []);

  // 3. Conditional rendering
  if (loading) {
    return <p>Loading articles from Express...</p>;
  }

  if (error) {
    return (
      <div style={{ color: 'red' }}>
        Error: {error}
      </div>
    );
  }

  // 4. Display articles
  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '20px'
        }}
      >
        <h2>Article Catalog ({articles.length})</h2>

        <Link to="/nouveau" className="btn-primary">
          + New Article
        </Link>
      </div>

      <div className="card-grid">
        {articles.map((article) => (
          <div key={article.id} className="card">
            <span className="badge">
              {article.categorie}
            </span>

            <h3>{article.titre}</h3>

            <p>{article.contenu}</p>

            <Link to={`/articles/${article.id}`}>
              Read detail →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}