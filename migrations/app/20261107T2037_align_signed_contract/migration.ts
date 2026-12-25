#!/usr/bin/env -S node
import { Migration, MigrationCLI } from "@prisma/orm-postgres/migration";
import type { Contract as End } from "../../snapshots/3b2a66f9eb99c6239c55e86d52f57a0f8bbdfba386d77218a83a67957c2413cf/contract";
import endContract from "../../snapshots/3b2a66f9eb99c6239c55e86d52f57a0f8bbdfba386d77218a83a67957c2413cf/contract.json" with {
  type: "json",
};
import type { Contract as Start } from "../../snapshots/d1fe3cfd5c29782bd8c46771c4f89bb8cc79f7eb7be3dffae2dd930ed88c64db/contract";
import startContract from "../../snapshots/d1fe3cfd5c29782bd8c46771c4f89bb8cc79f7eb7be3dffae2dd930ed88c64db/contract.json" with {
  type: "json",
};

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [];
  }
}

MigrationCLI.run(import.meta.url, M);
