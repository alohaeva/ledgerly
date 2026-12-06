import type { Clock } from "@ledgerly/domain";

export class SystemClock implements Clock {
  readonly #timeZone: string;

  /** Business time zone decides which calendar day "today" is. */
  constructor(timeZone = "UTC") {
    this.#timeZone = timeZone;
  }

  now(): Temporal.Instant { return Temporal.Now.instant(); }
  today(): Temporal.PlainDate { return Temporal.Now.plainDateISO(this.#timeZone); }
}
