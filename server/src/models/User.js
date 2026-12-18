import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required.'],
    trim: true,
    minlength: 2,
    maxlength: 80,
  },
  email: {
    type: String,
    required: [true, 'Email is required.'],
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
    index: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
  targetRole: { type: String, trim: true, maxlength: 100, default: '' },
  skills: { type: [String], default: [], validate: [(items) => items.length <= 40, 'You can add up to 40 skills.'] },
  experienceLevel: {
    type: String,
    enum: ['Beginner', 'Fresher', 'Intermediate', 'Experienced', ''],
    default: '',
  },
  education: { type: String, trim: true, maxlength: 200, default: '' },
  preferredRoles: { type: [String], default: [] },
  tokenVersion: { type: Number, default: 0, select: false },
}, { timestamps: true, versionKey: false });

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    targetRole: this.targetRole,
    skills: this.skills,
    experienceLevel: this.experienceLevel,
    education: this.education,
    preferredRoles: this.preferredRoles,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
