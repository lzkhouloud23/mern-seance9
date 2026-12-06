import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  titre: { type: String, required: true, trim: true },
  categorie: { type: String, default: 'Architecture' },
  contenu: { type: String, required: true },
  auteur: { type: String, default: 'Etudiant Polytech' }
}, { timestamps: true });

export const Article = mongoose.models.Article || mongoose.model('Article', articleSchema);
