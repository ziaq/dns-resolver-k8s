type Config = {
  server: {
    port: number;
    host: string;
    env: string;
  };
  dns: {
    timeout: number;
    retryAttempts: number;
    concurrentLimit: number;
  };
  timezone: string;
};

const config: Config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    host: process.env.HOST || '0.0.0.0',
    env: process.env.NODE_ENV || 'development',
  },
  dns: {
    timeout: parseInt(process.env.DNS_TIMEOUT || '5000', 10),
    retryAttempts: parseInt(process.env.DNS_RETRY_ATTEMPTS || '3', 10),
    concurrentLimit: parseInt(process.env.DNS_CONCURRENT_LIMIT || '50', 10),
  },
  timezone: process.env.TZ || 'Europe/Moscow',
};

function validateConfig(): void {
  if (config.server.port < 1 || config.server.port > 65535) {
    throw new Error('Invalid PORT: must be between 1 and 65535');
  }
  if (config.dns.timeout < 1000 || config.dns.timeout > 30000) {
    throw new Error('Invalid DNS_TIMEOUT: must be between 1000 and 30000');
  }
  if (config.dns.retryAttempts < 1 || config.dns.retryAttempts > 10) {
    throw new Error('Invalid DNS_RETRY_ATTEMPTS: must be between 1 and 10');
  }
  if (config.dns.concurrentLimit < 1 || config.dns.concurrentLimit > 200) {
    throw new Error('Invalid DNS_CONCURRENT_LIMIT: must be between 1 and 200');
  }
}

validateConfig();

export default config;
