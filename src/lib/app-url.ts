export function configuredAppOrigin() {
  const configured = process.env.APP_URL?.trim();
  if (!configured) return null;
  try {
    return new URL(configured).origin;
  } catch {
    throw new Error("APP_URL must be an absolute URL, for example https://app.example.com");
  }
}

export function resolveAppOrigin(requestOrigin: string) {
  return configuredAppOrigin() ?? requestOrigin;
}

export function appOriginIsConfigured() {
  return process.env.NODE_ENV !== "production" || Boolean(configuredAppOrigin());
}
