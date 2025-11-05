import { Inject, Injectable } from "@nestjs/common";
import { Knex } from "knex";
import { KNEX_CONNECTION } from "src/Modules/Knex/constants";

@Injectable()
export class ExampleClient {
  constructor(
    @Inject(KNEX_CONNECTION) private readonly knex: Knex,
  ) {}

  async get(): Promise<void> {
    return;
  }
}