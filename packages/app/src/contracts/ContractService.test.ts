import { describe, expect, it } from "vitest";
import type { Clock, Contract, ContractId, ContractRepository, Id, IdGenerator } from "@ledgerly/domain";
import { ContractService } from "./ContractService.ts";

// Hand-written fakes: app tests must not need @ledgerly/infra (that would break layering).
class FakeRepo implements ContractRepository {
  rows = new Map<ContractId, Contract>();
  async findById(id: ContractId) { return this.rows.get(id) ?? null; }
  async save(c: Contract) { this.rows.set(c.id, c); }
}
const fixedClock: Clock = {
  now: () => Temporal.Instant.from("2026-01-15T09:00:00Z"),
  today: () => Temporal.PlainDate.from("2026-01-15"),
};
const seqIds: IdGenerator = { next: <B extends string>() => "c-1" as Id<B> };
const build = (contracts = new FakeRepo()) => new ContractService({ contracts, ids: seqIds, clock: fixedClock });

describe("ContractService.sign", () => {
  it("stores a contract signed on the clock's business date", async () => {
    const repo = new FakeRepo();
    const id = await build(repo).sign({ product: "Spreadsheet", amountMinor: 120_00n });
    expect(repo.rows.get(id)?.signedOn.toString()).toBe("2026-01-15");
  });

  it("rejects non-positive amounts", async () => {
    await expect(build().sign({ product: "Database", amountMinor: 0n })).rejects.toThrow("positive");
  });
});
