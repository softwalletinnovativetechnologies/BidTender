const User = require('../models/User');
const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const CompanyProfile = require('../models/CompanyProfile');
const { generateToken, generateRefreshToken } = require('../utils/jwt');
const { logAudit } = require('../utils/auditLogger');
const bcrypt = require('bcryptjs');

// @desc    Register user & default organization
// @route    POST /api/v1/auth/register
// @access   Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, organizationName, organizationSlug } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = await User.create({
      name,
      email,
      password: hashedPassword,
      isVerified: true
    });

    // Create default organization
    const slug = organizationSlug || organizationName.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.floor(Math.random() * 1000);
    
    const organization = await Organization.create({
      name: organizationName || `${name}'s Organization`,
      slug,
      owner: user._id
    });

    // Create membership as owner
    await OrganizationMember.create({
      organization: organization._id,
      user: user._id,
      role: 'owner',
      status: 'active'
    });

    // Create default company profile
    await CompanyProfile.create({
      organization: organization._id,
      legalName: organization.name,
      registrationNumber: 'REG-' + Math.floor(Math.random() * 1000000),
      contactEmail: email
    });

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    await logAudit({
      organizationId: organization._id,
      userId: user._id,
      action: 'REGISTER',
      module: 'auth',
      details: `User registered and organization ${organization.name} created`
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        token,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        organization: {
          id: organization._id,
          name: organization.name,
          slug: organization.slug
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route    POST /api/v1/auth/login
// @access   Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    user.lastLogin = Date.now();
    await user.save();

    // Find primary organization membership
    const membership = await OrganizationMember.findOne({ user: user._id, status: 'active' }).populate('organization');
    const organization = membership ? membership.organization : null;

    if (organization) {
      await logAudit({
        organizationId: organization._id,
        userId: user._id,
        action: 'LOGIN',
        module: 'auth',
        details: 'User logged in successfully'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      data: {
        token,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        organization: organization ? {
          id: organization._id,
          name: organization.name,
          slug: organization.slug
        } : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route    GET /api/v1/auth/me
// @access   Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const memberships = await OrganizationMember.find({ user: user._id, status: 'active' }).populate('organization');

    res.status(200).json({
      success: true,
      message: 'Current user fetched successfully',
      data: {
        user,
        organizations: memberships.map(m => ({
          id: m.organization._id,
          name: m.organization.name,
          slug: m.organization.slug,
          role: m.role
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route    POST /api/v1/auth/logout
// @access   Private
exports.logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: '' });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
