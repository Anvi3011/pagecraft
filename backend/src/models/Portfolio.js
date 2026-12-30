import mongoose from 'mongoose';

const blockSchema = new mongoose.Schema({
  id: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, required: true, enum: ['header', 'about', 'skills', 'projects', 'experience', 'contact', 'footer'] },
  data: { type: mongoose.Schema.Types.Mixed, default: {}, validate: (value) => value && typeof value === 'object' && !Array.isArray(value) },
}, { _id: false, strict: true });

const portfolioSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  theme: { type: mongoose.Schema.Types.Mixed, default: {} },
  blocks: { type: [blockSchema], default: [], validate: { validator: (blocks) => blocks.length <= 100 && new Set(blocks.map((b) => b.id)).size === blocks.length, message: 'Blocks must have unique IDs and at most 100 entries.' } },
  published: { type: Boolean, default: false },
  visitCount: { type: Number, default: 0, min: 0 },
  slug: { type: String, unique: true, sparse: true, index: true },
  publishedAt: Date,
}, { timestamps: true, minimize: false });

export default mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);
