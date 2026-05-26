const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('../models/User');
const Task = require('../models/Task');
const { Team, Resource, Workflow } = require('../models/index');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('🌱 Connected to MongoDB. Seeding...');

  // Clear existing
  await Promise.all([User.deleteMany(), Task.deleteMany(), Team.deleteMany(), Resource.deleteMany(), Workflow.deleteMany()]);

  // Users
  const superadmin = await User.create({
    name: 'Admin User',
    email: 'admin@corecontrol.com',
    password: 'Admin@1234',
    role: 'superadmin',
    department: 'Management',
    isVerified: true,
  });

  const manager = await User.create({
    name: 'Sarah Manager',
    email: 'manager@corecontrol.com',
    password: 'Manager@1234',
    role: 'manager',
    department: 'Engineering',
    isVerified: true,
    manager: superadmin._id,
  });

  const employees = await User.insertMany([
    { name: 'Alice Dev', email: 'alice@corecontrol.com', password: 'Alice@1234', role: 'employee', department: 'Engineering', isVerified: true, manager: manager._id },
    { name: 'Bob Designer', email: 'bob@corecontrol.com', password: 'Bob@1234', role: 'employee', department: 'Design', isVerified: true, manager: manager._id },
    { name: 'Carol QA', email: 'carol@corecontrol.com', password: 'Carol@1234', role: 'employee', department: 'QA', isVerified: true, manager: manager._id },
  ]);

  // Team
  const team = await Team.create({
    name: 'Engineering Team',
    department: 'Engineering',
    manager: manager._id,
    members: [manager._id, ...employees.map(e => e._id)],
  });

  await User.updateMany({ _id: { $in: [manager._id, ...employees.map(e => e._id)] } }, { team: team._id });

  // Resources
  await Resource.insertMany([
    { name: 'Development Server', type: 'equipment', capacity: 100, allocated: 60, available: 40, team: team._id },
    { name: 'Alice Dev', type: 'human', capacity: 100, allocated: 80, available: 20, assignedTo: employees[0]._id, team: team._id },
    { name: 'Cloud Budget', type: 'budget', capacity: 10000, allocated: 4500, available: 5500, unit: '$', team: team._id },
    { name: 'Design Software', type: 'software', capacity: 100, allocated: 50, available: 50, assignedTo: employees[1]._id, team: team._id },
  ]);

  // Workflow
  const workflow = await Workflow.create({
    name: 'Feature Development Workflow',
    description: 'Standard workflow for developing new features',
    createdBy: superadmin._id,
    steps: [
      { order: 1, name: 'Planning', assigneeRole: 'manager', estimatedHours: 4 },
      { order: 2, name: 'Development', assigneeRole: 'employee', estimatedHours: 24 },
      { order: 3, name: 'Code Review', assigneeRole: 'manager', estimatedHours: 4 },
      { order: 4, name: 'QA Testing', assigneeRole: 'employee', estimatedHours: 8 },
      { order: 5, name: 'Deployment', assigneeRole: 'admin', estimatedHours: 2 },
    ],
    isTemplate: true,
  });

  // Tasks
  await Task.insertMany([
    { title: 'Setup CI/CD Pipeline', description: 'Configure GitHub Actions for automated deployment', status: 'completed', priority: 'high', createdBy: superadmin._id, assignedTo: [employees[0]._id], team: team._id, dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), completedAt: new Date(), progress: 100, actualHours: 8 },
    { title: 'Design new Dashboard UI', description: 'Redesign the main dashboard for better UX', status: 'in_progress', priority: 'medium', createdBy: manager._id, assignedTo: [employees[1]._id], team: team._id, dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), progress: 60, estimatedHours: 16 },
    { title: 'Write Unit Tests', description: 'Achieve 80% code coverage', status: 'todo', priority: 'medium', createdBy: manager._id, assignedTo: [employees[2]._id], team: team._id, dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), estimatedHours: 12 },
    { title: 'API Documentation', description: 'Document all REST endpoints using Swagger', status: 'todo', priority: 'low', createdBy: superadmin._id, assignedTo: [employees[0]._id], team: team._id, dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), estimatedHours: 6 },
    { title: 'Performance Audit', description: 'Identify and fix performance bottlenecks', status: 'overdue', priority: 'critical', createdBy: manager._id, assignedTo: [employees[0]._id, employees[2]._id], team: team._id, dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
    { title: 'Monthly Onboarding Template', description: 'Template for onboarding new employees', status: 'todo', priority: 'medium', createdBy: superadmin._id, team: team._id, isTemplate: true, templateName: 'Employee Onboarding' },
  ]);

  console.log('✅ Seed complete!');
  console.log('\n📋 Test Accounts:');
  console.log('  Admin:   admin@corecontrol.com   / Admin@1234');
  console.log('  Manager: manager@corecontrol.com / Manager@1234');
  console.log('  Employee: alice@corecontrol.com  / Alice@1234');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
