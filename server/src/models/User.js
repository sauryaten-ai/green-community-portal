import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 8, select: false },
  community: { type: String, default: 'Green Community', trim: true },
  role: { type: String, enum: ['member', 'admin'], default: 'member' },
isActive: { type: Boolean, default: true },
webauthnChallenge: {
  type: String,
  default: undefined
},

authenticators: [{
  credentialID: {
    type: String,
    required: true
  },
  credentialPublicKey: {
    type: Buffer,
    required: true
  },
  counter: {
    type: Number,
    default: 0
  },
  transports: {
    type: [String],
    default: []
  }
}]
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
