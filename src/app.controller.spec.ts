import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  it('answers the health check', () => {
    const controller = new AppController(new AppService());
    expect(controller.getHello()).toBe('Hello from tasks-api 🚀');
  });
});
