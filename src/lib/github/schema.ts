import { z } from "zod";

export const githubContributionDaySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  contributionCount: z.number().int().min(0),
  weekday: z.number().int().min(0).max(6),
});

export const githubContributionWeekSchema = z.object({
  contributionDays: z.array(githubContributionDaySchema),
});

export const githubContributionCalendarSchema = z.object({
  totalContributions: z.number().int().min(0),
  weeks: z.array(githubContributionWeekSchema),
});

export const githubViewerSchema = z.object({
  login: z.string().min(1),
  name: z.string().nullable().optional(),
  avatarUrl: z.string().optional(),
  contributionsCollection: z.object({
    contributionCalendar: githubContributionCalendarSchema,
  }),
});

export const githubGraphQlResponseSchema = z.object({
  data: z
    .object({
      viewer: githubViewerSchema.nullable(),
    })
    .nullable()
    .optional(),
  errors: z
    .array(
      z.object({
        message: z.string(),
        type: z.string().optional(),
      }),
    )
    .optional(),
});

export type GitHubGraphQlResponse = z.infer<typeof githubGraphQlResponseSchema>;
