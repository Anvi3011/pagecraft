import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
}, { timestamps: true });
schema.methods.setPassword = async function (password) { this.passwordHash = await bcrypt.hash(password, 12); };
schema.methods.verifyPassword = function (password) { return bcrypt.compare(password, this.passwordHash); };
export default mongoose.models.User || mongoose.model('User', schema);
