import { connectDatabase, disconnectDatabase } from './src/config/database.js';
import { loadAndValidateEnv } from './src/config/env.js';
import { createApp } from './src/app.js';

const startServer = async () => {
  let config;
  try {
    config = loadAndValidateEnv();
  } catch (error) {
    console.error(`[Startup Error] ${error.message}`);
    process.exit(1);
  }

  try {
    await connectDatabase(config.mongodbUri);
    console.log('[Database] Connected to MongoDB successfully');
  } catch (error) {
    console.error(`[Database Error] ${error.message}`);
    process.exit(1);
  }

  const app = createApp();
  const server = app.listen(config.port, () => {
    console.log(
      `[Server] TaskFlow API running in ${config.nodeEnv} mode on port ${config.port}`
    );
  });

  const shutdown = async (signal) => {
    console.log(`[Server] ${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      console.log('[Server] Shutdown complete');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled Rejection]', reason);
    shutdown('unhandledRejection');
  });
};

startServer();
