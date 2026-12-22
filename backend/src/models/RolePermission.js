const mongoose = require('mongoose');

const rolePermissionSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Please add a role name'],
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  permissions: [{
    type: String,
    required: true
  }],
  isCustom: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

rolePermissionSchema.index({ organization: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('RolePermission', rolePermissionSchema);
