#!/usr/bin/env -S node
import { Migration, MigrationCLI } from "@prisma/orm-postgres/migration";
import type { Contract as Start } from "../../snapshots/3b2a66f9eb99c6239c55e86d52f57a0f8bbdfba386d77218a83a67957c2413cf/contract";
import startContract from "../../snapshots/3b2a66f9eb99c6239c55e86d52f57a0f8bbdfba386d77218a83a67957c2413cf/contract.json" with {
  type: "json",
};
import type { Contract as End } from "../../snapshots/a1fe7f65ec688cd2edd086d215de3feb0f33fbc1bd6230d91cfd55f3c9737d26/contract";
import endContract from "../../snapshots/a1fe7f65ec688cd2edd086d215de3feb0f33fbc1bd6230d91cfd55f3c9737d26/contract.json" with {
  type: "json",
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropIndex({
        schema: "public",
        table: "DbTableStats",
        index: "DbTableStats_tableName_snapshotDate_idx",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
