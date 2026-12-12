
import mongoose from 'mongoose';

const communitySettingsSchema = new mongoose.Schema({
  communityName: {
    type: String,
    default: 'Green Community',
    required: true
  },
  registrationsOpen: {
    type: Boolean,
    default: true
  },
  announcement: {
    type: String,
    default: 'Welcome to Green Community!'
  }
}, { timestamps: true });

export default mongoose.model('CommunitySettings', communitySettingsSchema);
