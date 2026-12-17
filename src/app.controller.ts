import { Controller, Get } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  // GET / -> a public health check
  @Public()
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
