import mongoose from 'mongoose';

/**
 * User Schema according to Team Contract:
 * - Stores name, email, passwordHash, and role
 * - passwordHash has select: false by default for security
 * - Hashing is performed in auth.service.js before persistence
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  {
    timestamps: true,
    toJSON: { transform: (_doc, ret) => { delete ret.passwordHash; delete ret.__v; return ret; } },
    toObject: { transform: (_doc, ret) => { delete ret.passwordHash; delete ret.__v; return ret; } },
  }
);

const User = mongoose.model('User', userSchema);

export default User;
