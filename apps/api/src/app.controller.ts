import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import type { User } from '@cali/shared';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): User {
    return this.appService.getUser();
  }
}
