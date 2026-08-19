import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsDateString,
} from 'class-validator';

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'professional';

export class CreateMemberDto {
  @IsNotEmpty()
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsEnum(['male', 'female', 'other', 'prefer_not_to_say'])
  gender!: Gender;

  @IsNotEmpty()
  @IsDateString()
  dateOfBirth!: string; // 'YYYY-MM-DD'

  @IsEnum(['beginner', 'intermediate', 'advanced', 'professional'])
  skillLevel!: SkillLevel;

  @IsNotEmpty()
  @IsString()
  province!: string; // e.g. 'Phnom Penh', 'Siem Reap', 'Battambang'

  @IsOptional()
  @IsString()
  bio?: string;
}