import { Injectable } from '@nestjs/common';
import type { User } from '@cali/shared';

@Injectable()
export class AppService {
  getUser(): User {
    return {
      id: '1',
      telegramId: '123456',
      firstName: 'Sergey',
      username: 'ysonae',
    };
  }
}
