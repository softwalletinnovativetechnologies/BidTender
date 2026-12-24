const mongoose = require('mongoose');
require('dotenv').config();
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bidtender';
const bcrypt = require('bcryptjs');

async function run() {
  await mongoose.connect(MONGO_URI);
  const User = mongoose.model('User', new mongoose.Schema({}, { strict: false }));
  const OrgMember = mongoose.model('OrganizationMember', new mongoose.Schema({}, { strict: false }));
  const Organization = mongoose.model('Organization', new mongoose.Schema({}, { strict: false }));

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin123', salt);

  let user = await User.findOne({ email: 'admin@bidpilot.ai' });
  if (!user) {
    user = await User.create({
      name: 'Enterprise User',
      email: 'admin@bidpilot.ai',
      password: hashedPassword,
      isVerified: true,
      role: 'super_admin'
    });
    console.log('Created user:', user._id);
  } else {
    user.password = hashedPassword;
    await user.save();
    console.log('Updated user password:', user._id);
  }

  let org = await Organization.findById('6b2cbd1812c2a227a13674b8');
  if (!org) {
    org = await Organization.create({
      _id: new mongoose.Types.ObjectId('6b2cbd1812c2a227a13674b8'),
      name: 'BidPilot Platform HQ',
      slug: 'bidpilot-platform-hq'
    });
    console.log('Created org 6b2cbd1812c2a227a13674b8');
  }

  let member = await OrgMember.findOne({ user: user._id, organization: org._id });
  if (!member) {
    member = await OrgMember.create({
      user: user._id,
      organization: org._id,
      role: 'owner',
      status: 'active'
    });
    console.log('Created membership linking user to org 6b2cbd1812c2a227a13674b8');
  } else {
    member.status = 'active';
    await member.save();
    console.log('Updated membership status to active');
  }

  await mongoose.disconnect();
}

run().catch(console.error);
