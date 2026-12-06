import { randomUUID } from "node:crypto";
import type { Id, IdGenerator } from "@ledgerly/domain";

/**
 * UUIDv4 for now, on purpose. M5 (Identity Field): measure B-tree page splits / insert speed with v4,
 * then switch to the built-in `randomUUIDv7()` (time-ordered, no dependency) and record the numbers in an ADR.
 */
export class RandomIdGenerator implements IdGenerator {
  next<Brand extends string>(): Id<Brand> { return randomUUID() as Id<Brand>; }
}
