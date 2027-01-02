let asked = false;
const rest = () => new Promise<void>((ok) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => ok(), { timeout: 2000 }) : setTimeout(ok, 120)));

/** While the player looks at the map, the valley is fetched and its ground painted, so that entering takes less. */
export async function prepareCity() {
  if (asked || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  asked = true;
  try {
    for (const load of [() => import('../App'), () => import('./BasqueCityScene'), () => import('./ValleyAirfield')]) {
      await rest();
      await load();
    }
    await rest();
    (await import('./Nature')).paintAhead();
  } catch {
    // It will be fetched on entering, as always.
    asked = false;
  }
}
