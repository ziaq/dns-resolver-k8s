import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { testDnsConnectivity } from '../utils/testDnsConnectivity';
import config from '../config';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/health', async (request: FastifyRequest, reply: FastifyReply) => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });

  fastify.get('/ready', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const dnsOk = await testDnsConnectivity(config.dns.timeout);

      if (!dnsOk) {
        reply.code(503);
        return {
          status: 'not_ready',
          dns: 'unavailable',
        };
      }

      return {
        status: 'ready',
        dns: 'ok',
      };
    } catch (error: any) {
      console.error(JSON.stringify({ level: 'error', message: error.message }));
      reply.code(503);
      return {
        status: 'not_ready',
        error: error.message,
      };
    }
  });
}
