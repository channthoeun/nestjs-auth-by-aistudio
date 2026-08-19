// src/members/entities/member.entity.ts
export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type SkillLevel =
  'beginner' | 'intermediate' | 'advanced' | 'professional';
export type ConnectionStatus = 'none' | 'pending' | 'accepted' | 'rejected';

export interface MemberEntity {
  id: string;
  userId: string;
  name: string;
  title: string;
  company: string;
  avatarUrl: string;
  gender: Gender;
  dateOfBirth: string;
  age?: number;
  skillLevel: SkillLevel;
  province: string;
  bio?: string;
  connectionStatus?: ConnectionStatus;
  matchScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConnectionEntity {
  id: string;
  senderId: string;
  receiverId: string;
  status: ConnectionStatus;
  createdAt: Date;
}
