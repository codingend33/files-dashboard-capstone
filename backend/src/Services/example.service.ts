import { Injectable } from "@nestjs/common";
import { ExampleClient } from "src/Clients/example.client";

@Injectable()
export class ExampleService {
  constructor(
    private readonly exampleClient: ExampleClient,
  ) {}

  async get(): Promise<void> {
    return this.exampleClient.get();
  }

}