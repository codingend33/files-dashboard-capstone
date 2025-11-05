import { Controller, Get } from '@nestjs/common';
import { ExampleService } from 'src/Services/example.service';

@Controller('/')
export class ExampleController {
  constructor(
    private readonly exampleService: ExampleService,
  ) { }

  @Get('')
  async get(): Promise<void> {
    return this.exampleService.get();
  }
}
