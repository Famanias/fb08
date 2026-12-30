export function resolveClientIp(req: Request, env: Partial<NodeJS.ProcessEnv> = process.env): string {
  if (env.NETLIFY === 'true' || Boolean(env.SITE_ID && env.URL)) {
    return (
      req.headers.get('x-nf-client-connection-ip')?.trim() ||
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      'unknown'
    );
  }
  if (env.VERCEL) {
    return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  }
  return 'local';
}
