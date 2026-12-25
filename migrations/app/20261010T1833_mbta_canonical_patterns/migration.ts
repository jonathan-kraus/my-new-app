#!/usr/bin/env -S node
import { col, Migration, MigrationCLI } from "@prisma/orm-postgres/migration";
import type { Contract as Start } from "../../snapshots/74d46fa37171f1f6f79e4baeaa15090b21df91f009b2cb8aba47185791f37fe2/contract";
import startContract from "../../snapshots/74d46fa37171f1f6f79e4baeaa15090b21df91f009b2cb8aba47185791f37fe2/contract.json" with {
  type: "json",
};
import type { Contract as End } from "../../snapshots/d1fe3cfd5c29782bd8c46771c4f89bb8cc79f7eb7be3dffae2dd930ed88c64db/contract";
import endContract from "../../snapshots/d1fe3cfd5c29782bd8c46771c4f89bb8cc79f7eb7be3dffae2dd930ed88c64db/contract.json" with {
  type: "json",
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: "public",
        table: "MbtaPattern",
        column: col("canonical", "bool", {
          codecRef: { codecId: "pg/bool@1" },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
