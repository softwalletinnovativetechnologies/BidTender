const Organization = require('../models/Organization');
const OrganizationMember = require('../models/OrganizationMember');
const User = require('../models/User');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get organization details
// @route    GET /api/v1/organizations/current
// @access   Private
exports.getOrganization = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({ success: false, message: 'Organization context not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Organization fetched successfully',
      data: req.organization
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update organization
// @route    PUT /api/v1/organizations/current
// @access   Private (Owner/Admin)
exports.updateOrganization = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({ success: false, message: 'Organization context not found' });
    }

    const {
      name,
      logo,
      registrationNumber,
      gstNumber,
      email,
      phone,
      website,
      industry,
      address,
      settings
    } = req.body;

    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (logo !== undefined) updateFields.logo = logo;
    if (registrationNumber !== undefined) updateFields.registrationNumber = registrationNumber;
    if (gstNumber !== undefined) updateFields.gstNumber = gstNumber;
    if (email !== undefined) updateFields.email = email;
    if (phone !== undefined) updateFields.phone = phone;
    if (website !== undefined) updateFields.website = website;
    if (industry !== undefined) updateFields.industry = industry;
    if (address !== undefined) updateFields.address = address;
    if (settings !== undefined) updateFields.settings = settings;

    const updatedOrg = await Organization.findByIdAndUpdate(
      req.organization._id,
      updateFields,
      { new: true, runValidators: true }
    );

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'UPDATE',
      module: 'organization',
      targetId: req.organization._id,
      details: 'Organization details and settings updated'
    });

    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: updatedOrg
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List organization members
// @route    GET /api/v1/organizations/members
// @access   Private
exports.listMembers = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({ success: false, message: 'Organization context not found' });
    }

    const members = await OrganizationMember.find({ organization: req.organization._id })
      .populate('user', 'name email avatar isActive lastLogin role');

    res.status(200).json({
      success: true,
      message: 'Members listed successfully',
      data: members
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Invite member to organization
// @route    POST /api/v1/organizations/members/invite
// @access   Private (Owner/Admin)
exports.inviteMember = async (req, res, next) => {
  try {
    if (!req.organization) {
      return res.status(404).json({ success: false, message: 'Organization context not found' });
    }

    const { email, role } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      // Create invited user stub
      user = await User.create({
        name: email.split('@')[0],
        email,
        password: Math.random().toString(36).slice(-10),
        isVerified: false
      });
    }

    let member = await OrganizationMember.findOne({
      organization: req.organization._id,
      user: user._id
    });

    if (member) {
      return res.status(400).json({ success: false, message: 'User is already a member of this organization' });
    }

    member = await OrganizationMember.create({
      organization: req.organization._id,
      user: user._id,
      role: role || 'member',
      status: 'invited',
      invitedBy: req.user._id
    });

    await logAudit({
      organizationId: req.organization._id,
      userId: req.user._id,
      action: 'INVITE_MEMBER',
      module: 'organization',
      targetId: user._id,
      details: `Invited member ${email} with role ${role || 'member'}`
    });

    const populatedMember = await OrganizationMember.findById(member._id).populate('user', 'name email avatar isActive lastLogin role');

    res.status(201).json({
      success: true,
      message: 'Member invited successfully',
      data: populatedMember
    });
  } catch (error) {
    next(error);
  }
};
