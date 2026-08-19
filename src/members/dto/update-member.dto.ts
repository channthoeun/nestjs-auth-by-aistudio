// src/members/dto/update-member.dto.ts
import { IsEnum, IsOptional, IsString, IsDateString } from 'class-validator';
import type { Gender, SkillLevel } from './create-member.dto'; // <-- Changed to 'import type'

export class UpdateMemberDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsEnum(['male', 'female', 'other', 'prefer_not_to_say'])
  gender?: Gender;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsEnum(['beginner', 'intermediate', 'advanced', 'professional'])
  skillLevel?: SkillLevel;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @IsString()
  bio?: string;
}