import * as dns from 'dns/promises';
import retry from 'async-retry';

const DNS_ERROR_TYPES: Record<string, string> = {
  ENOTFOUND: 'NXDOMAIN',
  ETIMEOUT: 'TIMEOUT',
  ESERVFAIL: 'SERVFAIL',
  EREFUSED: 'REFUSED',
  ECONNREFUSED: 'CONNREFUSED',
  ECANCELED: 'TIMEOUT',
};

type DnsResult = {
  success: boolean;
  domain: string;
  addresses?: string[];
  error?: string;
  errorCode?: string;
};

type ResolveOptions = {
  timeout?: number;
  retries?: number;
};

export async function resolveDomain(
  domain: string,
  options: ResolveOptions = {}
): Promise<DnsResult> {
  const { timeout = 5000, retries = 3 } = options;
  const startTime = Date.now();

  // async-retry: retries = число повторов ПОСЛЕ первой попытки
  // т.е. retries=2 даёт 1 попытка + 2 повтора = 3 всего
  const actualRetries = Math.max(0, retries - 1);

  try {
    const result = await retry(
      async (bail, attempt) => {
        try {
          const dnsPromise = dns.resolve4(domain);
          const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('ETIMEOUT')), timeout);
          });

          const addresses = await Promise.race([dnsPromise, timeoutPromise]);

          console.log(JSON.stringify({
            level: 'debug',
            domain,
            attempt,
            duration: Date.now() - startTime
          }));

          return { success: true, domain, addresses };
        } catch (error: any) {
          if (error.code === 'ENOTFOUND') {
            bail(error);
            return { success: false, domain, error: 'NXDOMAIN', errorCode: error.code };
          }

          console.log(JSON.stringify({
            level: 'debug',
            domain,
            attempt,
            error: error.message
          }));
          throw error;
        }
      },
      {
        retries: actualRetries,
        minTimeout: 0,
        maxTimeout: 0,
      }
    );

    return result;
  } catch (error: any) {
    const errorType = DNS_ERROR_TYPES[error.code] || 'UNKNOWN';

    console.log(JSON.stringify({
      level: 'warn',
      domain,
      error: errorType,
      duration: Date.now() - startTime,
    }));

    return {
      success: false,
      domain,
      error: errorType,
      errorCode: error.code,
    };
  }
}
