import { resolveDomain } from './resolveDomain';

export async function testDnsConnectivity(timeout = 5000): Promise<boolean> {
  try {
    const result = await resolveDomain('google.com', { timeout, retries: 1 });
    return result.success;
  } catch (error: any) {
    console.error(JSON.stringify({ level: 'error', message: 'DNS test failed' }));
    return false;
  }
}
