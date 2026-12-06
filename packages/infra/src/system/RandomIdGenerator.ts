import { randomUUID } from "node:crypto";
import type { Id, IdGenerator } from "@ledgerly/domain";

/** UUIDv4 for now. M5 (Identity Field) swaps to UUIDv7 for index locality — write the ADR then. */
export class RandomIdGenerator implements IdGenerator {
  next<Brand extends string>(): Id<Brand> { return randomUUID() as Id<Brand>; }
}
