
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Estimate from '../models/Estimate.js';
import CommunitySettings from '../models/CommunitySettings.js';

try {
  await connectDB();

  const oldName = 'KSIT Community';
  const newName = 'Green Community';

  const users = await User.updateMany(
    { community: oldName },
    { $set: { community: newName } }
  );

  const estimates = await Estimate.updateMany(
    { community: oldName },
    { $set: { community: newName } }
  );

  await CommunitySettings.findOneAndUpdate(
    {},
    {
      $set: {
        communityName: newName,
        registrationsOpen: true,
        announcement: 'Welcome to Green Community!'
      }
    },
    { upsert: true, new: true }
  );

  const members = await User.countDocuments({
    role: 'member',
    community: newName
  });

  console.log('Community migration successful!');
  console.log(`Updated users: ${users.modifiedCount}`);
  console.log(`Updated estimates: ${estimates.modifiedCount}`);
  console.log(`Total members: ${members}`);

} catch (error) {
  console.error('Migration failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
