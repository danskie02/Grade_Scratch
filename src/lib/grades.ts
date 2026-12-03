/** Philippine-style 1.0–5.0 scale (1.0 best, 5.0 fail). */
export const GRADE_MIN = 1;
export const GRADE_MAX = 5;

export function isValidGrade(score: number | null): boolean {
  if (score === null) return true;
  return !Number.isNaN(score) && score >= GRADE_MIN && score <= GRADE_MAX;
}

/**
 * Remarks:
 * 1.0 — Excellent
 * 1.1–1.50 — Superior
 * 1.60–2.00 — Very Good
 * 2.10–2.50 — Good
 * 2.60–3.00 — Fair
 * 5.00 — Failed
 *
 * Values in the small gaps between bands use the next higher band.
 * Anything above 3.00 is Failed.
 */
export function toGradeRemark(score: number | null | undefined): string | null {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return null;
  }

  if (score <= 1.0) return "Excellent";
  if (score <= 1.5) return "Superior";
  if (score <= 2.0) return "Very Good";
  if (score <= 2.5) return "Good";
  if (score <= 3.0) return "Fair";
  return "Failed";
}

export function formatScore(score: number | null | undefined): string {
  if (score === null || score === undefined || Number.isNaN(score)) {
    return "—";
  }

  return score.toFixed(2);
}
