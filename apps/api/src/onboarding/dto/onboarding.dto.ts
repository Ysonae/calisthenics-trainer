import { OnboardingRequest } from '@cali/shared';
import { IsIn, IsInt, Max, Min } from 'class-validator';

export class OnboardingDto implements OnboardingRequest {
  @IsInt()
  @Min(100)
  @Max(250)
  heightCm!: number;

  @IsInt()
  @Min(30)
  @Max(300)
  weightKg!: number;

  @IsInt()
  @Min(12)
  @Max(100)
  age!: number;

  @IsIn(['male', 'female'])
  gender!: 'male' | 'female';

  @IsInt()
  @Min(0)
  @Max(100)
  maxPullups!: number;
}
