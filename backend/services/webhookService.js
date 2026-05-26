const { Webhook } = require('../models/index');
const logger = require('../utils/logger');

exports.trigger = async (event, payload) => {
  try {
    const webhooks = await Webhook.find({ isActive: true, events: event });
    if (!webhooks.length) return;

    const promises = webhooks.map(async (webhook) => {
      try {
        const body = formatPayload(webhook.platform, event, payload);
        const headers = { 'Content-Type': 'application/json', ...(webhook.headers || {}) };
        if (webhook.secret) headers['X-CoreControl-Secret'] = webhook.secret;

        const response = await fetch(webhook.url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(10000),
        });

        await Webhook.findByIdAndUpdate(webhook._id, {
          lastTriggered: new Date(),
          $inc: { successCount: response.ok ? 1 : 0, failureCount: response.ok ? 0 : 1 }
        });

        logger.info(`Webhook triggered: ${webhook.name} for event ${event}`);
      } catch (err) {
        await Webhook.findByIdAndUpdate(webhook._id, { $inc: { failureCount: 1 } });
        logger.error(`Webhook failed: ${webhook.name}`, err.message);
      }
    });

    await Promise.allSettled(promises);
  } catch (err) {
    logger.error('Webhook trigger error:', err);
  }
};

function formatPayload(platform, event, data) {
  if (platform === 'slack') {
    return {
      text: `*CoreControl Event: ${event}*`,
      blocks: [{
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*${event}*\n${data.title || JSON.stringify(data).slice(0, 200)}`
        }
      }]
    };
  }
  // Generic / Trello / Google Calendar / custom
  return { event, timestamp: new Date(), data };
}
