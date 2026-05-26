const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'review', 'completed', 'cancelled', 'overdue'],
    default: 'todo'
  },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  category: { type: String, trim: true },
  tags: [{ type: String }],

  // Assignment
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },

  // Dates
  dueDate: { type: Date },
  startDate: { type: Date, default: Date.now },
  completedAt: { type: Date },

  // Template
  isTemplate: { type: Boolean, default: false },
  templateName: { type: String },
  parentTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' }, // for subtasks
  subtasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],

  // Workflow / triggers
  workflow: { type: mongoose.Schema.Types.ObjectId, ref: 'Workflow' },
  triggers: [{
    event: { type: String, enum: ['on_complete', 'on_deadline_miss', 'on_assign', 'on_start'] },
    action: { type: String, enum: ['notify', 'create_task', 'webhook', 'escalate'] },
    config: { type: mongoose.Schema.Types.Mixed }
  }],

  // Resources
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }],
  estimatedHours: { type: Number, default: 0 },
  actualHours: { type: Number, default: 0 },

  // Comments
  comments: [{
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String },
    createdAt: { type: Date, default: Date.now }
  }],

  // Attachments
  attachments: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],

  // Progress
  progress: { type: Number, default: 0, min: 0, max: 100 },

  // Recurring
  isRecurring: { type: Boolean, default: false },
  recurrence: {
    frequency: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly'] },
    interval: { type: Number, default: 1 },
    endDate: { type: Date }
  },

  // Notification tracking
  deadlineNotificationSent: { type: Boolean, default: false },
}, { timestamps: true });

taskSchema.index({ assignedTo: 1, status: 1 });
taskSchema.index({ team: 1, status: 1 });
taskSchema.index({ dueDate: 1 });
taskSchema.index({ createdBy: 1 });

module.exports = mongoose.model('Task', taskSchema);
