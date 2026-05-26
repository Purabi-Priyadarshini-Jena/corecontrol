const mongoose = require('mongoose');

// ──────────────── TEAM ────────────────
const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  department: { type: String },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  parentTeam: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  subTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Team' }],
  isActive: { type: Boolean, default: true },
  performance: {
    tasksCompleted: { type: Number, default: 0 },
    tasksOverdue: { type: Number, default: 0 },
    avgProductivity: { type: Number, default: 0 },
  }
}, { timestamps: true });

// ──────────────── RESOURCE ────────────────
const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: ['human', 'equipment', 'software', 'budget', 'other'], default: 'human' },
  description: { type: String },
  capacity: { type: Number, default: 100 }, // percentage or units
  allocated: { type: Number, default: 0 },
  available: { type: Number, default: 100 },
  unit: { type: String, default: '%' },
  cost: { type: Number, default: 0 },
  costUnit: { type: String, default: 'per_hour' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  tags: [{ type: String }],
  isActive: { type: Boolean, default: true },
  schedule: [{
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    startDate: Date,
    endDate: Date,
    allocationPercent: Number
  }]
}, { timestamps: true });

// ──────────────── WORKFLOW ────────────────
const workflowSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isActive: { type: Boolean, default: true },
  isTemplate: { type: Boolean, default: false },
  steps: [{
    order: Number,
    name: String,
    description: String,
    assigneeRole: { type: String, enum: ['admin', 'manager', 'employee'] },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    estimatedHours: Number,
    triggers: [{
      event: String,
      action: String,
      config: mongoose.Schema.Types.Mixed
    }],
    isOptional: { type: Boolean, default: false }
  }],
  triggers: [{
    event: { type: String },
    action: { type: String },
    config: { type: mongoose.Schema.Types.Mixed }
  }],
  stats: {
    timesUsed: { type: Number, default: 0 },
    avgCompletionTime: { type: Number, default: 0 }
  }
}, { timestamps: true });

// ──────────────── WEBHOOK ────────────────
const webhookSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  platform: { type: String, enum: ['slack', 'trello', 'google_calendar', 'custom'], default: 'custom' },
  events: [{ type: String }], // task.created, task.completed, etc.
  secret: { type: String },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastTriggered: { type: Date },
  successCount: { type: Number, default: 0 },
  failureCount: { type: Number, default: 0 },
  headers: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: true });

// ──────────────── REPORT ────────────────
const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['resource_utilization', 'workflow_efficiency', 'team_performance', 'task_analytics', 'custom'], required: true },
  generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  dateRange: {
    from: Date,
    to: Date
  },
  filters: { type: mongoose.Schema.Types.Mixed },
  data: { type: mongoose.Schema.Types.Mixed },
  summary: { type: String },
  isScheduled: { type: Boolean, default: false },
  schedule: {
    frequency: String,
    nextRun: Date,
    recipients: [String]
  }
}, { timestamps: true });

module.exports = {
  Team: mongoose.model('Team', teamSchema),
  Resource: mongoose.model('Resource', resourceSchema),
  Workflow: mongoose.model('Workflow', workflowSchema),
  Webhook: mongoose.model('Webhook', webhookSchema),
  Report: mongoose.model('Report', reportSchema),
};
