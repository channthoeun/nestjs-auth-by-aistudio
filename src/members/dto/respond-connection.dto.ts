// src/members/dto/respond-connection.dto.ts
import { IsEnum, IsNotEmpty } from 'class-validator';

export class RespondConnectionDto {
  @IsNotEmpty()
  @IsEnum(['accepted', 'rejected'])
  action!: 'accepted' | 'rejected';
}
