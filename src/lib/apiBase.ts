type ApiBaseOptions = {
  configuredBase?: string;
  production: boolean;
};

export function resolveApiBase(options: ApiBaseOptions): string {
  const { configuredBase, production } = options;
  const configured = configuredBase?.trim();

  // Browsers call the API directly: hosting bot protection can reject
  // requests originating from Vercel's shared proxy addresses.
  return configured || (production ? 'https://api.intechome.com' : '');
}
