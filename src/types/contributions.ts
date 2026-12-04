/**
 * Shared contribution data structures.
 *
 * These types are intentionally framework agnostic: they are used by the GitHub
 * integration on the server and by the Phaser world generator on the client.
 */

export interface ContributionDay {
  /** ISO date key (`YYYY-MM-DD`, UTC). */
  date: string;
  contributionCount: number;
  /** 0 = Sunday ... 6 = Saturday (UTC). */
  weekday: number;
  /**
   * True for days after "today" that only exist to complete the final calendar
   * week. Future days never award XP or count towards streaks.
   */
  isFuture?: boolean;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionWeek[];
  startDate: string;
  endDate: string;
  /** Timestamp of the GitHub retrieval that produced this data. */
  fetchedAt?: string;
  /** Total reported by GitHub, kept for diagnostics/validation. */
  reportedTotalContributions?: number;
}

export interface GitHubViewer {
  login: string;
  name: string | null;
  avatarUrl: string;
}
