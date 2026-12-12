
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Estimate from '../models/Estimate.js';
import { calculateEstimate } from './estimate.js';

const TARGET_MEMBERS = 128;

try {
  await connectDB();

  // Create admin if it doesn't exist.
  let admin = await User.findOne({
    email: 'admin@renewcommunity.in'
  });

  if (!admin) {
    await User.create({
      name: 'Community Administrator',
      email: 'admin@renewcommunity.in',
      password: 'Admin@123',
      community: 'Green Community',
      role: 'admin'
    });
  }

  // Create demo members until the community reaches 128.
  const existingMembers = await User.countDocuments({
    role: 'member',
    community: 'Green Community'
  });

  for (let i = existingMembers + 1; i <= TARGET_MEMBERS; i++) {
    const number = String(i).padStart(3, '0');

    await User.create({
      name: `Demo Resident ${number}`,
      email: `resident${number}@demo.renewcommunity.in`,
      password: 'DemoResident@123',
      community: 'Green Community',
      role: 'member'
    });
  }

  // Fetch demo residents.
  const residents = await User.find({
    role: 'member',
    community: 'Green Community',
    email: /^resident\d{3}@demo\.renewcommunity\.in$/
  });

  // Find residents who already have estimates.
  const existingEstimates = await Estimate.find({
    user: { $in: residents.map(user => user._id) }
  }).select('user');

  const residentsWithEstimates = new Set(
    existingEstimates.map(item => item.user.toString())
  );

  const demoEstimates = [];

  for (let i = 0; i < residents.length; i++) {
    const resident = residents[i];

    // Don't create duplicate estimates when seeding again.
    if (residentsWithEstimates.has(resident._id.toString())) {
      continue;
    }

    // Varied but realistic demo household inputs.
    const monthlyUnits = 180 + ((i * 37) % 421);
    const tariff = 6.5 + ((i % 5) * 0.5);
    const monthlyBill = Math.round(monthlyUnits * tariff + 250);
    const roofArea = 350 + ((i * 53) % 651);

    const input = {
      monthlyBill,
      monthlyUnits,
      roofArea,
      tariff
    };

    const result = calculateEstimate(input);

    demoEstimates.push({
      user: resident._id,
      community: 'Green Community',
      location: 'Bengaluru',
      monthlyBill,
      monthlyUnits,
      roofArea,
      tariff,
      ...result,
      isDemo: true
    });
  }

  if (demoEstimates.length > 0) {
    await Estimate.insertMany(demoEstimates);
  }

  const finalCount = await User.countDocuments({
    role: 'member',
    community: 'Green Community'
  });

  const totalEstimates = await Estimate.countDocuments({
    community: 'Green Community'
  });

  console.log('--------------------------------');
  console.log('Community seed completed!');
  console.log(`Community members: ${finalCount}`);
  console.log(`New demo estimates: ${demoEstimates.length}`);
  console.log(`Total estimates: ${totalEstimates}`);
  console.log('Admin: admin@renewcommunity.in');
  console.log('Admin password: Admin@123');
  console.log('Demo password: DemoResident@123');
  console.log('--------------------------------');

} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
