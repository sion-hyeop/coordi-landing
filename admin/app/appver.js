// Which version of the app the devices are on, and what the server can still ask of that version. No requests, no
// screen. A device is one of GA's (devices.js): GA is never told an account, so this counts phones, not people.
import { DAY, fromKst, newer, unsigned } from './devices.js';

/** The first version with the screen "새 버전으로 업데이트하기": it is shown when the server wants a newer one
 *  (config/app minIos, minAndroid). An older app has no such screen and goes on as it is, whatever the server wants. */
export const ASKS_FROM = '1.4.5';
/** The first version that keeps to 보기 전용 (config/app lockFrom). */
export const LOCKS_FROM = '1.4.7';
/** The first version that shows the notices of the admins (config/announcement): an older one can be told nothing. */
export const NOTICES_FROM = '1.4.0';

/** "1.4.2" is older than "1.4.10"; nothing is older than itself. */
export const older = (a, b) => a !== b && newer(a, b) === b;

/** What a version is to the server, which wants min[platform] (config/app: {iOS, Android}):
 *    unknown  the device did not tell its version
 *    silent   too old to be asked: the update screen is not in it
 *    asked    it shows the update screen, and nothing else, until it is updated
 *    current  the server wants nothing newer */
export function standing(platform, version, min = {}) {
  if (!version) return 'unknown';
  if (older(version, ASKS_FROM)) return 'silent';
  return min[platform] && older(version, min[platform]) ? 'asked' : 'current';
}

/** config/app as `min` of standing. */
export const wanted = (config = {}) => ({ iOS: config.minIos || '', Android: config.minAndroid || '' });

/** The apps people use (no simulators, reviewers or developers), by platform and version: how many devices, how many
 *  of them were used in the last week, and how many of them signed in. The platform with the most devices first, and in
 *  it the newest version. */
export function versionsOf(devices, now = Date.now()) {
  const groups = new Map(), all = {};
  for (const g of devices) {
    if (g.fam !== 'app' || g.cls !== 'real' || !g.n) continue;
    const key = `${g.platform} ${g.app}`, guests = unsigned(g);
    if (!groups.has(key)) groups.set(key, { key, platform: g.platform, version: g.app, n: 0, week: 0, signed: 0, guests: 0 });
    const row = groups.get(key);
    row.n += g.n;
    row.guests += guests;
    row.signed += g.n - guests;
    if (now - (fromKst(g.hour) || 0) < 7 * DAY) row.week += g.n;
    all[g.platform] = (all[g.platform] || 0) + g.n;
  }
  return [...groups.values()].sort((a, b) => all[b.platform] - all[a.platform] || a.platform.localeCompare(b.platform)
    || (older(a.version, b.version) ? 1 : older(b.version, a.version) ? -1 : 0));
}

const newestFirst = (a, b) => (older(a, b) ? 1 : older(b, a) ? -1 : 0);

/** On which version the apps people use were opened on each of `days` (yyyymmdd): per platform, the one with the most
 *  devices first, {platform, n: its devices, versions: those of these days, the newest first, rows: [{day, all, by:
 *  {version: devices}}] in the order of `days`, first: {version: the first day GA saw it at all}}. Only the days tell
 *  whether the phones follow a new version: the last version of a phone (versionsOf) stays what it was for as long as
 *  the app is not opened again. A phone that was updated on a day counts with the newer version on that day. */
export function dailyVersions(devices, days) {
  const of = new Map();
  for (const g of devices) {
    if (g.fam !== 'app' || g.cls !== 'real' || !g.n) continue;
    if (!of.has(g.platform)) of.set(g.platform, { platform: g.platform, n: 0, first: {}, by: {} });
    const p = of.get(g.platform);
    p.n += g.n;
    for (const [day, apps] of Object.entries(g.apps || {})) {
      let left = g.days[day]?.users ?? g.n;
      for (const v of Object.keys(apps).sort(newestFirst)) {
        const n = Math.min(apps[v], left);
        if (!n) continue;
        left -= n;
        if (!Object.hasOwn(p.first, v) || day < p.first[v]) p.first[v] = day;
        const at = (p.by[day] ||= {});
        at[v] = (Object.hasOwn(at, v) ? at[v] : 0) + n;
      }
    }
  }
  return [...of.values()].sort((a, b) => b.n - a.n || a.platform.localeCompare(b.platform)).map(({ platform, n, first, by }) => {
    const rows = days.map((day) => ({ day, by: by[day] || {}, all: Object.values(by[day] || {}).reduce((s, x) => s + x, 0) }));
    return { platform, n, first, rows, versions: [...new Set(rows.flatMap((r) => Object.keys(r.by)))].sort(newestFirst) };
  });
}

/** How many devices of versionsOf stand where (standing), how many would not keep to 보기 전용 (unlocked), and how many
 *  do not even show a notice (unreached). */
export function standings(rows, min) {
  const sum = { all: 0, unknown: 0, silent: 0, asked: 0, current: 0, unlocked: 0, unreached: 0 };
  for (const r of rows) {
    sum.all += r.n;
    sum[standing(r.platform, r.version, min)] += r.n;
    if (r.version && older(r.version, LOCKS_FROM)) sum.unlocked += r.n;
    if (r.version && older(r.version, NOTICES_FROM)) sum.unreached += r.n;
  }
  return sum;
}

/** Whether an app is what was chosen in a list: '' (any), '<1.4.5' (older than that), 'iOS 1.4.2' (just that one).
 *  A line that tells no version is in no choice but ''. */
export const chosen = (pick, platform, version) => !pick || (!!version && (pick[0] === '<' ? older(version, pick.slice(1)) : pick === `${platform} ${version}`));
