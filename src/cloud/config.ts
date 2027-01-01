/** The project that keeps the games. The key only names the project: without a player's code it opens nothing. */
const env = (import.meta as { env?: Record<string, string | undefined> }).env;
export const cloud = {
  base: env?.VITE_CLOUD_URL ?? '',
  key: env?.VITE_CLOUD_KEY ?? '',
};
export const cloudReady = () => cloud.base !== '';
