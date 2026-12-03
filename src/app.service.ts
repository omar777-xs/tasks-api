import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello from tasks-api 🚀';
  }

  createTask(): string {
    return 'Task created successfully!';
  }
}
