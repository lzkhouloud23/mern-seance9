import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();
const draftRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Limite atteinte: reessayez dans une minute.' }
});

router.post('/draft', protect, draftRateLimit, async (req, res) => {
  const { titre, ton } = req.body;
  if (!titre || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);
    return res.status(200).json({ brouillon });
  } catch (error) {
    console.error('Gemini draft failed:', error.message);
    return res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (!contenu || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    return res.status(200).json(synthese);
  } catch (error) {
    console.error('Gemini summary failed:', error.message);
    return res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;
