import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { processDomains, DomainRequest } from '../utils/processDomains';
import { resolveRequestSchema, resolveResponseSchema } from '../schemas/resolve';
import config from '../config';

export async function resolveRoutes(fastify: FastifyInstance) {
  fastify.post<{ Body: DomainRequest[] }>(
    '/resolve',
    {
      schema: {
        body: resolveRequestSchema,
        response: {
          200: resolveResponseSchema,
        },
      },
    },
    async (request: FastifyRequest<{ Body: DomainRequest[] }>, reply: FastifyReply) => {
      const domains = request.body;

      console.info(JSON.stringify({
        level: 'info',
        count: domains.length,
        message: 'DNS resolution request',
      }));

      try {
        const failedDomains = await processDomains(domains, {
          concurrentLimit: config.dns.concurrentLimit,
          timeout: config.dns.timeout,
          retries: config.dns.retryAttempts,
        });

        console.info(JSON.stringify({
          level: 'info',
          total: domains.length,
          failed: failedDomains.length,
        }));

        return failedDomains;
      } catch (error: any) {
        console.error(JSON.stringify({
          level: 'error',
          message: error.message,
        }));

        reply.code(500);
        return {
          statusCode: 500,
          error: 'Internal Server Error',
          message: 'DNS resolution failed',
        };
      }
    }
  );
}
