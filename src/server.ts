import 'dotenv/config';
import Fastify from 'fastify';
import { healthRoutes } from './routes/healthRoutes';
import { resolveRoutes } from './routes/resolveRoutes';
import config from './config';

async function start() {
  const app = Fastify({
    logger: false,
    disableRequestLogging: true,
  });

  app.setErrorHandler((error, _request, reply) => {
    console.error(JSON.stringify({ level: 'error', message: error.message }));

    if ((error as any).validation) {
      reply.code(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message: 'Validation error',
        validation: (error as any).validation,
      });
      return;
    }

    reply.code((error as any).statusCode || 500).send({
      statusCode: (error as any).statusCode || 500,
      error: error.name || 'Internal Server Error',
      message: error.message,
    });
  });

  app.register(healthRoutes);
  app.register(resolveRoutes);

  try {
    await app.listen({
      port: config.server.port,
      host: config.server.host,
    });

    console.info(JSON.stringify({
      level: 'info',
      port: config.server.port,
      env: config.server.env,
      message: 'Server started',
    }));
  } catch (error: any) {
    console.error(JSON.stringify({ level: 'error', message: error.message }));
    process.exit(1);
  }

  const signals = ['SIGTERM', 'SIGINT'] as const;

  signals.forEach((signal) => {
    process.on(signal, async () => {
      console.info(JSON.stringify({ level: 'info', message: `Shutdown ${signal}` }));

      try {
        await app.close();
        process.exit(0);
      } catch (error: any) {
        console.error(JSON.stringify({ level: 'error', message: error.message }));
        process.exit(1);
      }
    });
  });

  process.on('uncaughtException', (error) => {
    console.error(JSON.stringify({ level: 'fatal', message: error.message }));
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    console.error(JSON.stringify({ level: 'fatal', message: String(reason) }));
    process.exit(1);
  });
}

start();
