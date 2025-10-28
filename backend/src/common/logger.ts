import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json(),
  winston.format.printf(({ timestamp, level, message, context, trace, ...metadata }) => {
    let msg = `${timestamp} [${level}] ${context ? `[${context}]` : ''} ${message}`;
    if (Object.keys(metadata).length > 0) {
      msg += ` ${JSON.stringify(metadata)}`;
    }
    if (trace) {
      msg += `\n${trace}`;
    }
    return msg;
  }),
);

export const logger = WinstonModule.createLogger({
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize({ all: true }),
        winston.format.printf(({ timestamp, level, message, context }) => {
          return `${timestamp} ${level} ${context ? `[${context}]` : ''} ${message}`;
        }),
      ),
    }),
    new winston.transports.File({
      filename: `${process.env.LOG_FILE_PATH || './logs'}/error.log`,
      level: 'error',
      format: logFormat,
    }),
    new winston.transports.File({
      filename: `${process.env.LOG_FILE_PATH || './logs'}/combined.log`,
      format: logFormat,
    }),
  ],
  level: process.env.LOG_LEVEL || 'info',
});
