#!/usr/bin/env -S node
import { Migration, MigrationCLI } from "@prisma/orm-postgres/migration";
import type { Contract as End } from "../../snapshots/0d5d763cb692392e709286ed89ff0d03d8daac4d47ee2fedb25a15732d5d5ece/contract";
import endContract from "../../snapshots/0d5d763cb692392e709286ed89ff0d03d8daac4d47ee2fedb25a15732d5d5ece/contract.json" with {
  type: "json",
};
import type { Contract as Start } from "../../snapshots/c303f01db374744bae0c5717335879ffb7abe1d9c25660d612c4aa0de6f60a36/contract";
import startContract from "../../snapshots/c303f01db374744bae0c5717335879ffb7abe1d9c25660d612c4aa0de6f60a36/contract.json" with {
  type: "json",
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      // Existing rows were checked for NULL. Fail atomically if another environment
      // has NULL arrays instead of silently changing its stored data.
      this.setNotNull({ schema: "public", table: "Note", column: "tags" }),
      this.setNotNull({
        schema: "public",
        table: "TravelSegment",
        column: "seats",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
