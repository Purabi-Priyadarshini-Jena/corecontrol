const Task = require('../models/Task');
const User = require('../models/User');
const { Webhook } = require('../models/index');
const webhookService = require('../services/webhookService');
const logger = require('../utils/logger');

// @GET /api/tasks
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, assignedTo, team, page = 1, limit = 20, search, isTemplate } = req.query;
    const query = { isTemplate: isTemplate === 'true' };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (team) query.team = team;
    if (search) query.title = { $regex: search, $options: 'i' };

    // Role-based filtering
    if (req.user.role === 'employee') {
      query.assignedTo = req.user.id;
    } else if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    const skip = (page - 1) * limit;
    const [tasks, total] = await Promise.all([
      Task.find(query)
        .populate('assignedTo', 'name email avatar')
        .populate('createdBy', 'name email')
        .populate('team', 'name')
        .populate('resources', 'name type')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(query)
    ]);

    res.json({ success: true, data: tasks, pagination: { total, page: +page, limit: +limit, pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, createdBy: req.user.id });
    await task.populate([
      { path: 'assignedTo', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' }
    ]);

    // Fire webhook
    await webhookService.trigger('task.created', task);

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/tasks/:id
exports.getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email avatar role')
      .populate('createdBy', 'name email')
      .populate('team', 'name department')
      .populate('resources', 'name type capacity allocated')
      .populate('subtasks')
      .populate('comments.author', 'name avatar');

    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    const prevStatus = task.status;
    Object.assign(task, req.body);

    // Set completedAt when marking complete
    if (req.body.status === 'completed' && prevStatus !== 'completed') {
      task.completedAt = new Date();
      task.progress = 100;

      // Update assignee performance
      await User.updateMany(
        { _id: { $in: task.assignedTo } },
        { $inc: { 'performance.tasksCompleted': 1 } }
      );

      // Process triggers
      await processTriggers(task, 'on_complete');
      await webhookService.trigger('task.completed', task);
    }

    await task.save();
    await task.populate([
      { path: 'assignedTo', select: 'name email avatar' },
      { path: 'createdBy', select: 'name email' }
    ]);

    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks/:id/assign
exports.assignTask = async (req, res) => {
  try {
    const { userIds } = req.body;
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { assignedTo: { $each: userIds } } },
      { new: true }
    ).populate('assignedTo', 'name email avatar');

    await webhookService.trigger('task.assigned', task);
    res.json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks/:id/comment
exports.addComment = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { author: req.user.id, text: req.body.text } } },
      { new: true }
    ).populate('comments.author', 'name avatar');

    res.json({ success: true, data: task.comments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @GET /api/tasks/templates
exports.getTemplates = async (req, res) => {
  try {
    const templates = await Task.find({ isTemplate: true }).populate('createdBy', 'name');
    res.json({ success: true, data: templates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @POST /api/tasks/:id/from-template
exports.createFromTemplate = async (req, res) => {
  try {
    const template = await Task.findById(req.params.id);
    if (!template || !template.isTemplate) {
      return res.status(404).json({ success: false, message: 'Template not found' });
    }

    const taskData = template.toObject();
    delete taskData._id;
    taskData.isTemplate = false;
    taskData.createdBy = req.user.id;
    taskData.status = 'todo';
    taskData.progress = 0;
    Object.assign(taskData, req.body);

    const task = await Task.create(taskData);
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Internal helper
async function processTriggers(task, event) {
  if (!task.triggers || !task.triggers.length) return;
  const relevantTriggers = task.triggers.filter(t => t.event === event);

  for (const trigger of relevantTriggers) {
    if (trigger.action === 'create_task' && trigger.config) {
      await Task.create({ ...trigger.config, createdBy: task.createdBy, parentTask: task._id });
    }
  }
}
