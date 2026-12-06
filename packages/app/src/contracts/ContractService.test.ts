import { describe, expect, it } from "vitest";
import type { Clock, Contract, ContractId, ContractRepository, Id, IdGenerator } from "@ledgerly/domain";
import { ContractService } from "./ContractService.js";

// Hand-written fakes: app tests must not need @ledgerly/infra (that would break layering).
class FakeRepo implements ContractRepository {
  rows = new Map<ContractId, Contract>();
  async findById(id: ContractId) { return this.rows.get(id) ?? null; }
  async save(c: Contract) { this.rows.set(c.id, c); }
}
const fixedClock: Clock = { now: () => new Date("2026-01-15T00:00:00Z") };
const seqIds: IdGenerator = { next: <B extends string>() => "c-1" as Id<B> };

describe("ContractService.sign", () => {
  it("stores a contract stamped with the clock's date", async () => {
    const repo = new FakeRepo();
    const id = await new ContractService(repo, seqIds, fixedClock).sign({ product: "Spreadsheet", amountMinor: 120_00n });
    expect(repo.rows.get(id)?.signedOn.toISOString()).toBe("2026-01-15T00:00:00.000Z");
  });

  it("rejects non-positive amounts", async () => {
    const svc = new ContractService(new FakeRepo(), seqIds, fixedClock);
    await expect(svc.sign({ product: "Database", amountMinor: 0n })).rejects.toThrow("positive");
  });
});
