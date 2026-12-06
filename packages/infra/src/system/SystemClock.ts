import type { Clock } from "@ledgerly/domain";

export class SystemClock implements Clock {
  now(): Date { return new Date(); }
}
