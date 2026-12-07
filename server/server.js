import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';
import { Article } from './models/Article.js';

const app = express();
const allowedOrigins = [...new Set([
  ...(process.env.CORS_ORIGINS || '').split(','),
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://mern-seance9-8ygy.vercel.app'
].map((origin) => origin.trim()).filter(Boolean))];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));
app.use(express.json());

let articles = [
  { id: 1, titre: 'Architecture 3-Tiers React, Express & MongoDB Atlas', categorie: 'Architecture', contenu: 'La separation stricte entre le client SPA (Vite/React) et le serveur API REST.', auteur: 'Etudiant Polytech' },
  { id: 2, titre: 'Securite Stateless avec JWT', categorie: 'Cybersecurite', contenu: 'Pourquoi les sessions serveur traditionnelles disparaissent au profit des jetons signes.', auteur: 'Etudiant Polytech' },
  { id: 3, titre: 'Maitriser les Intercepteurs Axios', categorie: 'Securite', contenu: 'Centraliser la configuration reseau dans services/api.js.', auteur: 'Etudiant Polytech' },
  { id: 4, titre: 'Politique CORS en Production', categorie: 'ReseauDonnees', contenu: 'Pourquoi le navigateur bloque les appels entre localhost:5173 et localhost:5000.', auteur: 'Etudiant Polytech' }
];

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/health', (req, res) => {
  const database = process.env.MONGO_URI
    ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
    : 'memory-demo';
  return res.status(200).json({ status: 'OK', database, uptimeSeconds: Math.floor(process.uptime()) });
});

app.get('/api/articles', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const saved = await Article.find().sort({ createdAt: -1 }).lean();
      return res.status(200).json(saved.map((item) => ({ ...item, id: item._id.toString(), _id: undefined })));
    }
    return res.status(200).json(articles);
  } catch (error) { return next(error); }
});

app.get('/api/articles/:id', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Article not found' });
      const saved = await Article.findById(req.params.id).lean();
      if (!saved) return res.status(404).json({ message: 'Article not found' });
      return res.status(200).json({ ...saved, id: saved._id.toString(), _id: undefined });
    }
    const article = articles.find((item) => String(item.id) === req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });
    return res.status(200).json(article);
  } catch (error) { return next(error); }
});

app.post('/api/articles', protect, async (req, res, next) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre?.trim() || !contenu?.trim()) {
    return res.status(400).json({ message: 'Titre et contenu sont requis.' });
  }
  try {
    const articleData = { titre: titre.trim(), categorie: categorie || 'Architecture', contenu: contenu.trim(), auteur: req.user.name };
    if (mongoose.connection.readyState === 1) {
      const saved = await Article.create(articleData);
      return res.status(201).json({ ...saved.toObject(), id: saved._id.toString(), _id: undefined });
    }
    const id = articles.length ? Math.max(...articles.map((item) => Number(item.id) || 0)) + 1 : 1;
    const article = { id, ...articleData };
    articles.push(article);
    return res.status(201).json(article);
  } catch (error) { return next(error); }
});

app.delete('/api/articles/:id', protect, async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Article not found' });
      const removed = await Article.findByIdAndDelete(req.params.id);
      if (!removed) return res.status(404).json({ message: 'Article not found' });
    } else {
      const before = articles.length;
      articles = articles.filter((item) => String(item.id) !== req.params.id);
      if (articles.length === before) return res.status(404).json({ message: 'Article not found' });
    }
    return res.status(200).json({ message: 'Article deleted' });
  } catch (error) { return next(error); }
});

app.use((error, req, res, next) => {
  if (error.message === 'Origine bloquee par CORS_ORIGINS') {
    return res.status(403).json({ message: error.message });
  }
  console.error(error);
  return res.status(500).json({ message: 'Internal server error.' });
});

if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('Connected to MongoDB Atlas.'))
    .catch((error) => console.error('MongoDB connection failed:', error.message));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
