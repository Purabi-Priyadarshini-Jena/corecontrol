const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['superadmin', 'admin', 'manager', 'employee'], default: 'employee' },
  department: { type: String, trim: true },
  avatar: { type: String, default: '' },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  verificationToken: { type: String, select: false },
  verificationTokenExpires: { type: Date, select: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
  refreshToken: { type: String, select: false },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  permissions: {
    canCreateTask: { type: Boolean, default: true },
    canAssignTask: { type: Boolean, default: false },
    canManageResources: { type: Boolean, default: false },
    canViewReports: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false },
  },
  performance: {
    tasksCompleted: { type: Number, default: 0 },
    tasksOnTime: { type: Number, default: 0 },
    tasksOverdue: { type: Number, default: 0 },
    avgCompletionTime: { type: Number, default: 0 }, // in hours
    productivityScore: { type: Number, default: 0 },
  },
  lastLogin: { type: Date },
  joinedAt: { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Set permissions based on role
userSchema.pre('save', function (next) {
  if (this.isModified('role')) {
    switch (this.role) {
      case 'superadmin':
        this.permissions = { canCreateTask: true, canAssignTask: true, canManageResources: true, canViewReports: true, canManageUsers: true };
        break;
      case 'admin':
        this.permissions = { canCreateTask: true, canAssignTask: true, canManageResources: true, canViewReports: true, canManageUsers: true };
        break;
      case 'manager':
        this.permissions = { canCreateTask: true, canAssignTask: true, canManageResources: true, canViewReports: true, canManageUsers: false };
        break;
      default:
        this.permissions = { canCreateTask: true, canAssignTask: false, canManageResources: false, canViewReports: false, canManageUsers: false };
    }
  }
  next();
});

userSchema.index({ email: 1 });
userSchema.index({ team: 1 });

module.exports = mongoose.model('User', userSchema);
