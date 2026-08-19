// src/members/dto/search-member.dto.ts
import { IsEnum, IsInt, IsOptional, IsString, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import type { Gender, SkillLevel } from './create-member.dto'; // <-- Changed to 'import type'

export class SearchMemberDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsEnum(['male', 'female', 'other', 'prefer_not_to_say'])
  gender?: Gender;

  @IsOptional()
  @IsEnum(['beginner', 'intermediate', 'advanced', 'professional'])
  skillLevel?: SkillLevel;

  @IsOptional()
  @IsString()
  province?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(13)
  @Max(100)
  minAge?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(13)
  @Max(100)
  maxAge?: number;
}