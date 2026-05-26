const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const emailService = require('./emailService');
const logger = require('../utils/logger');

exports.scheduleJobs = () => {
  // Check for overdue tasks every hour
  cron.schedule('0 * * * *', async () => {
    try {
      const overdueTasks = await Task.find({
        status: { $in: ['todo', 'in_progress'] },
        dueDate: { $lt: new Date() },
      }).populate('assignedTo', 'name email');

      if (overdueTasks.length) {
        await Task.updateMany(
          { _id: { $in: overdueTasks.map(t => t._id) } },
          { status: 'overdue' }
        );

        // Update performance stats
        for (const task of overdueTasks) {
          await User.updateMany(
            { _id: { $in: task.assignedTo.map(u => u._id) } },
            { $inc: { 'performance.tasksOverdue': 1 } }
          );
        }

        logger.info(`Marked ${overdueTasks.length} tasks as overdue`);
      }
    } catch (err) {
      logger.error('Overdue task cron error:', err);
    }
  });

  // Send deadline reminders (24h before) - runs daily at 8am
  cron.schedule('0 8 * * *', async () => {
    try {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dayAfter = new Date(tomorrow);
      dayAfter.setDate(dayAfter.getDate() + 1);

      const tasks = await Task.find({
        status: { $in: ['todo', 'in_progress'] },
        dueDate: { $gte: tomorrow, $lt: dayAfter },
        deadlineNotificationSent: false,
      }).populate('assignedTo', 'name email');

      for (const task of tasks) {
        for (const user of task.assignedTo) {
          await emailService.sendTaskNotificationEmail(user.email, user.name, task, 'deadline');
        }
        task.deadlineNotificationSent = true;
        await task.save();
      }

      logger.info(`Sent deadline reminders for ${tasks.length} tasks`);
    } catch (err) {
      logger.error('Deadline reminder cron error:', err);
    }
  });

  // Update productivity scores daily at midnight
  cron.schedule('0 0 * * *', async () => {
    try {
      const users = await User.find({ isActive: true });
      for (const user of users) {
        const total = user.performance.tasksCompleted + user.performance.tasksOverdue;
        if (total > 0) {
          const score = Math.round((user.performance.tasksCompleted / total) * 100);
          user.performance.productivityScore = score;
          await user.save({ validateBeforeSave: false });
        }
      }
      logger.info('Productivity scores updated');
    } catch (err) {
      logger.error('Productivity score cron error:', err);
    }
  });

  // Create recurring tasks daily at 6am
  cron.schedule('0 6 * * *', async () => {
    try {
      const recurringTasks = await Task.find({
        isRecurring: true,
        status: 'completed',
        'recurrence.endDate': { $gte: new Date() }
      });

      for (const task of recurringTasks) {
        const now = new Date();
        let shouldCreate = false;
        const { frequency, interval } = task.recurrence;

        if (frequency === 'daily') shouldCreate = true;
        if (frequency === 'weekly' && now.getDay() === 1) shouldCreate = true;
        if (frequency === 'monthly' && now.getDate() === 1) shouldCreate = true;

        if (shouldCreate) {
          const newTask = task.toObject();
          delete newTask._id;
          newTask.status = 'todo';
          newTask.progress = 0;
          newTask.completedAt = undefined;
          newTask.deadlineNotificationSent = false;
          if (newTask.dueDate) {
            const days = frequency === 'daily' ? interval : frequency === 'weekly' ? 7 * interval : 30 * interval;
            newTask.dueDate = new Date(task.dueDate.getTime() + days * 24 * 60 * 60 * 1000);
          }
          await Task.create(newTask);
        }
      }

      logger.info('Recurring tasks processed');
    } catch (err) {
      logger.error('Recurring task cron error:', err);
    }
  });

  logger.info('⏰ Scheduled jobs initialized');
};
