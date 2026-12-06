/**
 * Separated Interface (PoEAA p.476). Declared here, implemented in @ledgerly/infra.
 * Returns Temporal types, never `Date` (ADR 0004).
 */
export interface Clock {
  /** Exact moment, for audit timestamps. */
  now(): Temporal.Instant;
  /** Calendar date in the business time zone, for contract and recognition dates. */
  today(): Temporal.PlainDate;
}
