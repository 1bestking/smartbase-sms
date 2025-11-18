import Bull, { Queue, Job } from 'bull';
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.connect().catch(console.error);

// Queue configuration
const REDIS_CONFIG = {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
};

// Define queue types
export enum QueueType {
  EMAIL = 'email',
  SMS = 'sms',
  NOTIFICATION = 'notification',
  REPORT_GENERATION = 'report-generation',
  DATA_EXPORT = 'data-export',
  FILE_PROCESSING = 'file-processing',
  ANALYTICS = 'analytics',
  BACKUP = 'backup',
}

interface EmailJob {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: any[];
}

interface SMSJob {
  to: string | string[];
  message: string;
}

interface NotificationJob {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export class QueueManager {
  private queues: Map<QueueType, Queue> = new Map();

  constructor() {
    // Initialize queues
    Object.values(QueueType).forEach(queueType => {
      const queue = new Bull(queueType, REDIS_CONFIG);
      this.queues.set(queueType, queue);
      this.setupQueueHandlers(queue, queueType);
    });
  }

  // Setup queue event handlers
  private setupQueueHandlers(queue: Queue, queueType: QueueType) {
    queue.on('completed', (job: Job) => {
      console.log(`✅ Job completed: ${queueType} - ${job.id}`);
    });

    queue.on('failed', (job: Job, err: Error) => {
      console.error(`❌ Job failed: ${queueType} - ${job.id}`, err.message);
    });

    queue.on('stalled', (job: Job) => {
      console.warn(`⚠️ Job stalled: ${queueType} - ${job.id}`);
    });
  }

  // Add job to queue
  async addJob<T>(queueType: QueueType, data: T, options?: Bull.JobOptions): Promise<Job<T>> {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }

    const defaultOptions: Bull.JobOptions = {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000, // 5 seconds
      },
      removeOnComplete: true,
      removeOnFail: false,
    };

    return queue.add(data, { ...defaultOptions, ...options });
  }

  // Send email job
  async sendEmail(data: EmailJob, priority?: number) {
    return this.addJob(QueueType.EMAIL, data, {
      priority: priority || 5,
      attempts: 5,
    });
  }

  // Send SMS job
  async sendSMS(data: SMSJob, priority?: number) {
    return this.addJob(QueueType.SMS, data, {
      priority: priority || 5,
      attempts: 3,
    });
  }

  // Send notification job
  async sendNotification(data: NotificationJob) {
    return this.addJob(QueueType.NOTIFICATION, data, {
      priority: 10,
      attempts: 3,
    });
  }

  // Schedule recurring job
  async scheduleRecurringJob<T>(
    queueType: QueueType,
    data: T,
    cronExpression: string
  ): Promise<Bull.Job<T>> {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }

    return queue.add(data, {
      repeat: {
        cron: cronExpression,
      },
      removeOnComplete: true,
    });
  }

  // Get queue stats
  async getQueueStats(queueType: QueueType) {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }

    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
      queue.getDelayedCount(),
    ]);

    return { waiting, active, completed, failed, delayed };
  }

  // Get all queue stats
  async getAllQueueStats() {
    const stats: Record<string, any> = {};

    for (const [queueType, _] of this.queues) {
      stats[queueType] = await this.getQueueStats(queueType);
    }

    return stats;
  }

  // Pause queue
  async pauseQueue(queueType: QueueType) {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }
    await queue.pause();
  }

  // Resume queue
  async resumeQueue(queueType: QueueType) {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }
    await queue.resume();
  }

  // Clear queue
  async clearQueue(queueType: QueueType) {
    const queue = this.queues.get(queueType);
    if (!queue) {
      throw new Error(`Queue ${queueType} not found`);
    }
    await queue.empty();
    await queue.clean(0, 'completed');
    await queue.clean(0, 'failed');
  }

  // Close all queues
  async closeAll() {
    for (const queue of this.queues.values()) {
      await queue.close();
    }
  }
}

// Singleton instance
export const queueManager = new QueueManager();

// Export job interfaces
export type { EmailJob, SMSJob, NotificationJob };
