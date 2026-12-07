import type { ActivityType } from '@/features/activities/vocabulary';
import type { Challenge } from '@/features/challenges/model';
import type { ClubRole } from '@/features/clubs/model';

/** Windows the stats are computed over. UI copy reads these, so labels always match the queries. */
export const STATS_WINDOWS = {
  dashboardDays: 365,
  monthlyMonths: 12,
  dailyDistanceDays: 30,
} as const;

/** Days are bucketed in UTC. */
export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

/** GET /api/stats/dashboard: the viewer's last `STATS_WINDOWS.dashboardDays` days. */
export interface DashboardStats {
  activities: number;
  distanceMeters: number;
  activeDays: number;
  /** Joined challenges that are running and not yet complete. */
  challengesInProgress: number;
}

export interface ClubSummary {
  total: number;
  /** How many of the viewer's clubs they hold each role in. */
  byRole: Record<ClubRole, number>;
  /** Sum of the member counts of the viewer's clubs. */
  networkSize: number;
}

export interface MonthlyPoint {
  /** YYYY-MM */
  month: string;
  count: number;
  distanceKm: number;
}

export interface TypeShare {
  type: ActivityType;
  count: number;
  /** 0–100, rounded. */
  percentage: number;
}

export interface WeekdayPoint {
  day: (typeof WEEKDAYS)[number];
  count: number;
}

export interface DailyDistancePoint {
  /** YYYY-MM-DD */
  date: string;
  distanceKm: number;
  cumulativeKm: number;
}

/** GET /api/stats/profile: the viewer's all-time totals plus windowed chart series. */
export interface ProfileStats {
  totalActivities: number;
  totalDistanceMeters: number;
  totalChallenges: number;
  /** Joined challenges that are running and incomplete, soonest-ending first (at most 3). */
  activeChallenges: Challenge[];
  clubs: ClubSummary;
  /** Last `STATS_WINDOWS.monthlyMonths` months, oldest first, empty months included. */
  monthly: MonthlyPoint[];
  /** All time, most frequent first. */
  byType: TypeShare[];
  /** All time. */
  weekly: WeekdayPoint[];
  /** Last `STATS_WINDOWS.dailyDistanceDays` days, oldest first, empty days included. */
  dailyDistance: DailyDistancePoint[];
}

/** All-time overview for the assistant (MCP `get_user_stats`). */
export interface UserStats {
  userId: string;
  summary: {
    totalActivities: number;
    /** Meters. */
    totalDistance: number;
    /** Minutes. */
    totalTime: number;
    totalCalories: number;
    totalReps: number;
  };
  breakdowns: {
    byActivityType: Record<string, number>;
    byUnit: Record<string, number>;
    averagesByUnit: Record<string, number>;
  };
  trends: {
    activitiesLastWeek: number;
    activitiesLastMonth: number;
    currentStreak: number;
    longestStreak: number;
  };
  challenges: { totalParticipations: number; completed: number; completionRate: number };
  memberships: { totalClubs: number };
  mostRecentActivity: {
    name: string;
    type: string;
    date: string;
    value: number;
    unit: string;
  } | null;
  generatedAt: string;
}
