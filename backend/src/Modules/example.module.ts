import { Module } from "@nestjs/common";
import { ExampleClient } from "src/Clients/example.client";
import { ExampleController } from "src/Controllers/example.controller";
import { ExampleService } from "src/Services/example.service";


@Module({
  imports: [],
  controllers: [ExampleController],
  providers: [ExampleService, ExampleClient],
  exports: [ExampleService],
})
export class ExampleModule {}