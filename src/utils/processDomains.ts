import pLimit from 'p-limit';
import { resolveDomain } from './resolveDomain';

export interface DomainRequest {
  checkingDomain: string;
  directive: string;
}

export interface DomainResponse {
  checkingDomain: string;
  directive: string;
}

type ProcessOptions = {
  concurrentLimit?: number;
  timeout?: number;
  retries?: number;
};

export async function processDomains(
  domains: DomainRequest[],
  options: ProcessOptions = {}
): Promise<DomainResponse[]> {
  const { concurrentLimit = 50, timeout = 5000, retries = 3 } = options;

  if (!Array.isArray(domains) || domains.length === 0) {
    return [];
  }

  console.info(JSON.stringify({
    level: 'info',
    total: domains.length,
    message: 'Starting domain processing',
  }));

  const startTime = Date.now();
  const limit = pLimit(concurrentLimit);

  const promises = domains.map((domainObj) =>
    limit(async () => {
      const result = await resolveDomain(domainObj.checkingDomain, { timeout, retries });

      return {
        ...domainObj,
        ...result,
      };
    })
  );

  const results = await Promise.allSettled(promises);

  const failedDomains = results
    .map((result, index) => {
      if (result.status === 'rejected') {
        console.error(JSON.stringify({
          level: 'error',
          domain: domains[index].checkingDomain,
          error: result.reason,
        }));

        return {
          checkingDomain: domains[index].checkingDomain,
          directive: domains[index].directive,
        };
      } else if (!result.value.success) {
        return {
          checkingDomain: result.value.domain,
          directive: result.value.directive || result.value.domain,
        };
      }
      return null;
    })
    .filter((item): item is DomainResponse => item !== null);

  const duration = Date.now() - startTime;

  console.info(JSON.stringify({
    level: 'info',
    total: domains.length,
    success: domains.length - failedDomains.length,
    failed: failedDomains.length,
    duration,
  }));

  return failedDomains;
}
