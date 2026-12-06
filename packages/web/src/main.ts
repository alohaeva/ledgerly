import { createServer } from "node:http";
import type { ContractId, ProductKind } from "@ledgerly/domain";
import { buildServices } from "./compositionRoot.js";

// M1: bare node:http on purpose. M9 introduces Front Controller / MVC properly.
const services = buildServices();

const server = createServer(async (req, res) => {
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body, (_k, v) => (typeof v === "bigint" ? v.toString() : v)));
  };
  try {
    if (req.method === "GET" && req.url === "/health") return send(200, { ok: true });

    if (req.method === "POST" && req.url === "/contracts") {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      const body = JSON.parse(raw) as { product: ProductKind; amountMinor: string };
      const id = await services.contracts.sign({ product: body.product, amountMinor: BigInt(body.amountMinor) });
      return send(201, { id });
    }

    const m = req.url?.match(/^\/contracts\/([\w-]+)$/);
    if (req.method === "GET" && m) {
      const c = await services.contracts.get(m[1] as ContractId);
      // TRAP (M10): entity serialized straight to the wire. Leave it; DTOs replace it later.
      return c ? send(200, c) : send(404, { error: "not found" });
    }
    send(404, { error: "no route" });
  } catch (e) {
    send(400, { error: (e as Error).message });
  }
});

server.listen(3000, () => console.log("ledgerly on http://localhost:3000"));
