// ──────── RESOURCE CONTROLLER ────────
const { Resource, Team, Workflow, Webhook, Report } = require('../models/index');
const Task = require('../models/Task');
const User = require('../models/User');
const logger = require('../utils/logger');

// RESOURCES
exports.getResources = async (req, res) => {
  try {
    const { type, team } = req.query;
    const query = {};
    if (type) query.type = type;
    if (team) query.team = team;

    const resources = await Resource.find(query)
      .populate('assignedTo', 'name email')
      .populate('team', 'name')
      .sort({ name: 1 });

    res.json({ success: true, data: resources });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createResource = async (req, res) => {
  try {
    const resource = await Resource.create(req.body);
    res.status(201).json({ success: true, data: resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateResource = async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, data: resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.allocateResource = async (req, res) => {
  try {
    const { taskId, allocationPercent, startDate, endDate } = req.body;
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });

    if (resource.available < allocationPercent) {
      return res.status(400).json({ success: false, message: 'Insufficient resource availability' });
    }

    resource.schedule.push({ task: taskId, startDate, endDate, allocationPercent });
    resource.allocated += allocationPercent;
    resource.available -= allocationPercent;
    await resource.save();

    res.json({ success: true, data: resource });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// TEAMS
exports.getTeams = async (req, res) => {
  try {
    const teams = await Team.find({ isActive: true })
      .populate('manager', 'name email avatar')
      .populate('members', 'name email avatar role')
      .populate('parentTeam', 'name')
      .sort({ name: 1 });
    res.json({ success: true, data: teams });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createTeam = async (req, res) => {
  try {
    const team = await Team.create(req.body);
    if (req.body.members?.length) {
      await User.updateMany({ _id: { $in: req.body.members } }, { team: team._id });
    }
    res.status(201).json({ success: true, data: team });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateTeam = async (req, res) => {
  try {
    const team = await Team.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('manager', 'name email')
      .populate('members', 'name email avatar');
    if (!team) return res.status(404).json({ success: false, message: 'Team not found' });
    res.json({ success: true, data: team });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.addTeamMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const team = await Team.findByIdAndUpdate(req.params.id, { $addToSet: { members: userId } }, { new: true });
    await User.findByIdAndUpdate(userId, { team: team._id });
    res.json({ success: true, data: team });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// WORKFLOWS
exports.getWorkflows = async (req, res) => {
  try {
    const workflows = await Workflow.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: workflows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ success: true, data: workflow });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateWorkflow = async (req, res) => {
  try {
    const workflow = await Workflow.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!workflow) return res.status(404).json({ success: false, message: 'Workflow not found' });
    res.json({ success: true, data: workflow });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// WEBHOOKS
exports.getWebhooks = async (req, res) => {
  try {
    const webhooks = await Webhook.find().populate('createdBy', 'name email');
    res.json({ success: true, data: webhooks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createWebhook = async (req, res) => {
  try {
    const webhook = await Webhook.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ success: true, data: webhook });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateWebhook = async (req, res) => {
  try {
    const webhook = await Webhook.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: webhook });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteWebhook = async (req, res) => {
  try {
    await Webhook.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Webhook deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DASHBOARD
exports.getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = ['admin', 'superadmin', 'manager'].includes(req.user.role);

    const taskQuery = isAdmin ? {} : { assignedTo: userId };
    const now = new Date();
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const [
      totalTasks, completedTasks, inProgressTasks, overdueTasks,
      totalUsers, totalResources, recentTasks, tasksByPriority, tasksByStatus
    ] = await Promise.all([
      Task.countDocuments(taskQuery),
      Task.countDocuments({ ...taskQuery, status: 'completed' }),
      Task.countDocuments({ ...taskQuery, status: 'in_progress' }),
      Task.countDocuments({ ...taskQuery, status: 'overdue' }),
      isAdmin ? User.countDocuments({ isActive: true }) : Promise.resolve(null),
      isAdmin ? Resource.countDocuments({ isActive: true }) : Promise.resolve(null),
      Task.find(taskQuery).sort({ createdAt: -1 }).limit(5).populate('assignedTo', 'name avatar'),
      Task.aggregate([
        { $match: taskQuery },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Task.aggregate([
        { $match: { ...taskQuery, createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    // Productivity trend last 7 days
    const productivityTrend = await Task.aggregate([
      { $match: { ...taskQuery, completedAt: { $gte: new Date(now - 7 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$completedAt' } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalTasks, completedTasks, inProgressTasks, overdueTasks,
          totalUsers, totalResources,
          completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0
        },
        recentTasks,
        tasksByPriority,
        tasksByStatus,
        productivityTrend
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// REPORTS
exports.generateReport = async (req, res) => {
  try {
    const { type, dateRange, filters } = req.body;
    const from = new Date(dateRange?.from || Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = new Date(dateRange?.to || Date.now());

    let data = {};

    if (type === 'resource_utilization') {
      const resources = await Resource.find().populate('team', 'name');
      data = {
        resources: resources.map(r => ({
          name: r.name,
          type: r.type,
          capacity: r.capacity,
          allocated: r.allocated,
          utilization: r.capacity ? Math.round((r.allocated / r.capacity) * 100) : 0,
          team: r.team?.name
        })),
        avgUtilization: resources.length
          ? Math.round(resources.reduce((s, r) => s + (r.capacity ? (r.allocated / r.capacity) * 100 : 0), 0) / resources.length)
          : 0
      };
    } else if (type === 'workflow_efficiency') {
      const tasks = await Task.find({ createdAt: { $gte: from, $lte: to } });
      const completed = tasks.filter(t => t.status === 'completed');
      data = {
        totalTasks: tasks.length,
        completedTasks: completed.length,
        overdueTasks: tasks.filter(t => t.status === 'overdue').length,
        completionRate: tasks.length ? Math.round((completed.length / tasks.length) * 100) : 0,
        avgHours: completed.length ? Math.round(completed.reduce((s, t) => s + t.actualHours, 0) / completed.length) : 0
      };
    } else if (type === 'team_performance') {
      const teams = await Team.find().populate('members', 'name performance');
      data = teams.map(team => ({
        team: team.name,
        members: team.members.length,
        avgProductivity: team.performance.avgProductivity,
        tasksCompleted: team.performance.tasksCompleted
      }));
    }

    const report = await Report.create({
      title: `${type.replace(/_/g, ' ').toUpperCase()} Report`,
      type,
      generatedBy: req.user.id,
      dateRange: { from, to },
      filters,
      data
    });

    res.json({ success: true, data: { report, data } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getReports = async (req, res) => {
  try {
    const reports = await Report.find({ generatedBy: req.user.id })
      .populate('generatedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, data: reports });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// USERS
exports.getUsers = async (req, res) => {
  try {
    const { role, team, page = 1, limit = 20, search } = req.query;
    const query = { isActive: true };
    if (role) query.role = role;
    if (team) query.team = team;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(query).populate('team', 'name').populate('manager', 'name').skip(skip).limit(+limit).sort({ name: 1 }),
      User.countDocuments(query)
    ]);

    res.json({ success: true, data: users, pagination: { total, page: +page, limit: +limit } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { password, ...updateData } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true })
      .populate('team', 'name');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUserPerformance = async (req, res) => {
  try {
    const userId = req.params.id || req.user.id;
    const user = await User.findById(userId).select('name performance role');
    const tasks = await Task.find({ assignedTo: userId }).select('status dueDate completedAt priority');
    res.json({ success: true, data: { user, tasks } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
