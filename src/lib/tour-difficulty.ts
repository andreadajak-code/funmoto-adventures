// Browser-safe tour difficulty catalogue: one source of truth for the
// database enum values, the labels shown on public pages and in the dashboard.

export const TOUR_DIFFICULTY_VALUES = [
  "beginner",
  "beginner_intermediate",
  "intermediate",
  "intermediate_advanced",
  "advanced",
] as const;

export type TourDifficulty = (typeof TOUR_DIFFICULTY_VALUES)[number];

export type TourDifficultyLabel = (typeof TOUR_DIFFICULTY_LABELS)[TourDifficulty];

export const TOUR_DIFFICULTY_LABELS: Record<TourDifficulty, string> = {
  beginner: "Beginner",
  beginner_intermediate: "Beginner to intermediate",
  intermediate: "Intermediate",
  intermediate_advanced: "Intermediate to advanced",
  advanced: "Advanced",
};

export const isTourDifficulty = (value: unknown): value is TourDifficulty =>
  typeof value === "string" &&
  (TOUR_DIFFICULTY_VALUES as readonly string[]).includes(value);

/** Label for a stored difficulty; unknown or missing values fall back to Intermediate. */
export const tourDifficultyLabel = (value: unknown): string =>
  isTourDifficulty(value) ? TOUR_DIFFICULTY_LABELS[value] : TOUR_DIFFICULTY_LABELS.intermediate;

/** Options for dashboard selects: the two combined tiers first, the basic tiers kept for future tours. */
const TOUR_DIFFICULTY_ORDER: TourDifficulty[] = [
  "beginner_intermediate",
  "intermediate_advanced",
  "beginner",
  "intermediate",
  "advanced",
];

export const TOUR_DIFFICULTY_OPTIONS: { value: TourDifficulty; label: string }[] =
  TOUR_DIFFICULTY_ORDER.map((value) => ({ value, label: TOUR_DIFFICULTY_LABELS[value] }));
