import 'server-only';
import { convert, parseUnit, type Unit } from '@/lib/units';
import { normalizeActivityType, type ActivityType } from '@/features/activities/vocabulary';
import type { Challenge } from '@/features/challenges/model';
import { listChallenges } from '@/features/challenges/server/ops';
import type { Club } from '@/features/clubs/model';
import { listClubs } from '@/features/clubs/server/ops';
import {
  STATS_WINDOWS,
  WEEKDAYS,
  type ClubSummary,
  type DashboardStats,
  type ProfileStats,
  type UserStats,
} from '@/features/stats/model';
import { dayBuckets, latestActivity, type DayBucket } from '@/features/stats/server/repo';

const DAY_MS = 86_400_000;
const ACTIVE_CHALLENGES_LIMIT = 3;

const utcDay = (date: Date) => date.toISOString().slice(0, 10);
const daysAgo = (days: number, now: Date) => utcDay(new Date(now.getTime() - days * DAY_MS));
const round2 = (n: number) => Math.round(n * 100) / 100;

/** Sum of the buckets' values converted to `unit`; buckets of another dimension count as 0. */
const sumIn = (buckets: DayBucket[], unit: Unit) =>
  buckets.reduce((sum, b) => sum + (convert(b.total, b.unit, unit) ?? 0), 0);
const countOf = (buckets: DayBucket[]) => buckets.reduce((sum, b) => sum + b.count, 0);
const since = (buckets: DayBucket[], day: string) => buckets.filter((b) => b.day >= day);

function countBy<K extends string>(buckets: DayBucket[], key: (b: DayBucket) => K) {
  const counts = new Map<K, { count: number; total: number }>();
  for (const b of buckets) {
    const entry = counts.get(key(b)) ?? { count: 0, total: 0 };
    entry.count += b.count;
    entry.total += b.total;
    counts.set(key(b), entry);
  }
  return counts;
}

// Challenge status and progress come from the challenges feature (one definition, derived on read).
const LIST_LIMIT = 100;

/** Challenges the user joined (in progress or completed), with their progress. */
async function joinedChallenges(userId: string): Promise<Challenge[]> {
  const [open, completed] = await Promise.all([
    listChallenges(userId, { scope: 'mine', limit: LIST_LIMIT }),
    listChallenges(userId, { scope: 'completed', limit: LIST_LIMIT }),
  ]);
  return [...open, ...completed].filter((c) => c.isParticipant);
}

const inProgress = (c: Challenge) => c.status === 'active' && !c.progress?.completed;

export async function getDashboardStats(userId: string): Promise<DashboardStats> {
  const now = new Date();
  const [buckets, joined] = await Promise.all([dayBuckets(userId), joinedChallenges(userId)]);
  const recent = since(buckets, daysAgo(STATS_WINDOWS.dashboardDays, now));
  return {
    activities: countOf(recent),
    distanceKm: round2(sumIn(recent, 'kilometers')),
    activeDays: new Set(recent.map((b) => b.day)).size,
    challengesInProgress: joined.filter(inProgress).length,
  };
}

function monthlySeries(buckets: DayBucket[], now: Date): ProfileStats['monthly'] {
  const byMonth = Map.groupBy(buckets, (b) => b.day.slice(0, 7));
  return Array.from({ length: STATS_WINDOWS.monthlyMonths }, (_, i) => {
    const offset = STATS_WINDOWS.monthlyMonths - 1 - i;
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1))
      .toISOString()
      .slice(0, 7);
    const inMonth = byMonth.get(month) ?? [];
    return { month, count: countOf(inMonth), distanceKm: round2(sumIn(inMonth, 'kilometers')) };
  });
}

function dailyDistanceSeries(buckets: DayBucket[], now: Date): ProfileStats['dailyDistance'] {
  const byDay = Map.groupBy(buckets, (b) => b.day);
  let cumulative = 0;
  return Array.from({ length: STATS_WINDOWS.dailyDistanceDays }, (_, i) => {
    const date = daysAgo(STATS_WINDOWS.dailyDistanceDays - 1 - i, now);
    const distance = sumIn(byDay.get(date) ?? [], 'kilometers');
    cumulative += distance;
    return { date, distanceKm: round2(distance), cumulativeKm: round2(cumulative) };
  });
}

function clubSummary(clubs: Club[]): ClubSummary {
  const admins = clubs.filter((c) => c.role === 'admin').length;
  return {
    total: clubs.length,
    admins,
    members: clubs.length - admins,
    networkSize: clubs.reduce((sum, c) => sum + c.memberCount, 0),
  };
}

export async function getProfileStats(userId: string): Promise<ProfileStats> {
  const now = new Date();
  const [buckets, joined, clubs] = await Promise.all([
    dayBuckets(userId),
    joinedChallenges(userId),
    listClubs(userId, 'mine'),
  ]);
  const total = countOf(buckets);
  const byType = countBy<ActivityType>(buckets, (b) => normalizeActivityType(b.type));
  const byWeekday = countBy(buckets, (b) => WEEKDAYS[new Date(`${b.day}T00:00:00Z`).getUTCDay()]);
  return {
    totalActivities: total,
    totalDistanceKm: round2(sumIn(buckets, 'kilometers')),
    totalChallenges: joined.length,
    activeChallenges: joined
      .filter(inProgress)
      .sort((a, b) => a.endDate.localeCompare(b.endDate))
      .slice(0, ACTIVE_CHALLENGES_LIMIT),
    clubs: clubSummary(clubs),
    monthly: monthlySeries(buckets, now),
    byType: [...byType]
      .map(([type, { count }]) => ({
        type,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count),
    weekly: WEEKDAYS.map((day) => ({ day, count: byWeekday.get(day)?.count ?? 0 })),
    dailyDistance: dailyDistanceSeries(buckets, now),
  };
}

/** Consecutive-day streaks over distinct UTC days; the current streak must include today. */
function streaks(days: string[], now: Date): { current: number; longest: number } {
  const sorted = [...new Set(days)].sort();
  let longest = 0;
  let run = 0;
  sorted.forEach((day, i) => {
    const prev = sorted[i - 1];
    run = prev && Date.parse(day) - Date.parse(prev) === DAY_MS ? run + 1 : 1;
    longest = Math.max(longest, run);
  });
  const present = new Set(sorted);
  let current = 0;
  while (present.has(daysAgo(current, now))) current += 1;
  return { current, longest };
}

const toRecord = <K extends string>(
  map: Map<K, { count: number; total: number }>,
  pick: (v: { count: number; total: number }) => number,
) => Object.fromEntries([...map].map(([k, v]) => [k, pick(v)])) as Record<string, number>;

/** All-time overview used by the assistant's `get_user_stats` tool. */
export async function getUserStats(userId: string): Promise<UserStats> {
  const now = new Date();
  const [buckets, joined, clubs, latest] = await Promise.all([
    dayBuckets(userId),
    joinedChallenges(userId),
    listClubs(userId, 'mine'),
    latestActivity(userId),
  ]);
  const byUnit = countBy(buckets, (b) => parseUnit(b.unit) ?? b.unit);
  const completed = joined.filter((c) => c.progress?.completed).length;
  const { current, longest } = streaks(
    buckets.map((b) => b.day),
    now,
  );
  return {
    userId,
    summary: {
      totalActivities: countOf(buckets),
      totalDistance: Math.round(sumIn(buckets, 'meters')),
      totalTime: Math.round(sumIn(buckets, 'minutes')),
      totalCalories: Math.round(sumIn(buckets, 'calories')),
      totalReps: Math.round(sumIn(buckets, 'reps')),
    },
    breakdowns: {
      byActivityType: toRecord(
        countBy(buckets, (b) => normalizeActivityType(b.type)),
        (v) => v.count,
      ),
      byUnit: toRecord(byUnit, (v) => v.count),
      averagesByUnit: toRecord(byUnit, (v) => round2(v.total / v.count)),
    },
    trends: {
      activitiesLastWeek: countOf(since(buckets, daysAgo(7, now))),
      activitiesLastMonth: countOf(since(buckets, daysAgo(30, now))),
      currentStreak: current,
      longestStreak: longest,
    },
    challenges: {
      totalParticipations: joined.length,
      completed,
      completionRate: joined.length > 0 ? Math.round((completed / joined.length) * 100) : 0,
    },
    memberships: { totalClubs: clubs.length },
    mostRecentActivity: latest && {
      name: latest.name,
      type: normalizeActivityType(latest.type),
      date: latest.date,
      value: latest.value,
      unit: latest.unit,
    },
    generatedAt: now.toISOString(),
  };
}
