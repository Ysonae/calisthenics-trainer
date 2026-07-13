import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

class SetResultDto {
  @IsString()
  workoutExerciseId!: string;

  @IsInt()
  @Min(1)
  setNumber!: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  reps?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  durationSec?: number;
}

export class CompleteDayDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SetResultDto)
  results!: SetResultDto[];
}
