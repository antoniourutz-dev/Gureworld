/** The project that keeps the games, shared with Lexikoa. They live apart there, in their own schema. The key only names the project: without a player's code it opens nothing. */
const env = (import.meta as { env?: Record<string, string | undefined> }).env;
export const cloud = {
  base: env?.VITE_CLOUD_URL ?? 'https://awdajwrzxceqazmaorxc.supabase.co',
  key: env?.VITE_CLOUD_KEY ?? 'sb_publishable_USopGmel8SEMUckG1DoXTA_2-O0fQQk',
};
export const cloudReady = () => cloud.base !== '';
