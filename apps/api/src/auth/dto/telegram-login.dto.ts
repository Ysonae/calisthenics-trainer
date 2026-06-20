import { TelegramLoginRequest } from '@cali/shared';
import { IsNotEmpty, IsString } from 'class-validator';

export class TelegramLoginDto implements TelegramLoginRequest {
  @IsString()
  @IsNotEmpty()
  initData!: string;
}
