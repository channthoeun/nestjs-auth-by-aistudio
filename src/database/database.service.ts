// src/database/database.service.ts
import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';
import {
  MemberEntity,
  ConnectionEntity,
} from '../members/entities/member.entity';
import { CreateMemberDto } from '../members/dto/create-member.dto';
import { UpdateMemberDto } from '../members/dto/update-member.dto';
import { SearchMemberDto } from '../members/dto/search-member.dto';

// ==========================================
// 1. USERS REPOSITORY (Identity & Auth)
// ==========================================
export interface UserRecord {
  id: string;
  email: string;
  passwordHash?: string;
  name: string;
  createdAt: Date;
}

export interface InsertUserInput {
  id?: string; // Firebase UID or auto-generated UUID
  email: string;
  passwordHash?: string;
  name: string;
}

export interface FindOneUserFilter {
  id?: string;
  email?: string;
}

export class UsersRepository {
  constructor(private readonly pool: Pool) {}

  async findOne(filter: FindOneUserFilter): Promise<UserRecord | null> {
    const { id, email } = filter;
    if (!id && !email) {
      throw new Error('findOne requires at least an id or email filter');
    }

    const field = id ? 'id' : 'email';
    const value = id ? id : email?.toLowerCase();

    const query = `
      SELECT 
        id, 
        email, 
        password_hash AS "passwordHash", 
        name, 
        created_at AS "createdAt"
      FROM users 
      WHERE ${field} = $1 
      LIMIT 1
    `;

    const { rows } = await this.pool.query<UserRecord>(query, [value]);
    return rows[0] || null;
  }

  async insert(data: InsertUserInput): Promise<UserRecord> {
    const query = `
      INSERT INTO users (id, email, password_hash, name)
      VALUES (COALESCE($1, uuid_generate_v4()::text), $2, $3, $4)
      ON CONFLICT (email) DO UPDATE 
        SET name = EXCLUDED.name
      RETURNING 
        id, 
        email, 
        password_hash AS "passwordHash", 
        name, 
        created_at AS "createdAt"
    `;

    const values = [
      data.id || null,
      data.email.toLowerCase(),
      data.passwordHash || null,
      data.name,
    ];
    const { rows } = await this.pool.query<UserRecord>(query, values);
    return rows[0];
  }
}

// ==========================================
// 2. MEMBERS REPOSITORY (Public Profiles)
// ==========================================
export class MembersRepository {
  constructor(private readonly pool: Pool) {}

  async create(userId: string, data: CreateMemberDto): Promise<MemberEntity> {
    const query = `
      INSERT INTO members (
        user_id, name, title, company, avatar_url, gender, date_of_birth, skill_level, province, bio
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING 
        id, user_id AS "userId", name, title, company, 
        avatar_url AS "avatarUrl", gender, date_of_birth AS "dateOfBirth",
        EXTRACT(YEAR FROM AGE(date_of_birth))::int AS age,
        skill_level AS "skillLevel", province, bio,
        created_at AS "createdAt", updated_at AS "updatedAt"
    `;

    const values = [
      userId,
      data.name,
      data.title || 'Software Developer',
      data.company || 'Independent',
      data.avatarUrl ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=6366f1&color=fff`,
      data.gender,
      data.dateOfBirth,
      data.skillLevel,
      data.province,
      data.bio || '',
    ];

    const { rows } = await this.pool.query<MemberEntity>(query, values);
    return rows[0];
  }

  async findByUserId(userId: string): Promise<MemberEntity | null> {
    const query = `
      SELECT 
        id, user_id AS "userId", name, title, company, 
        avatar_url AS "avatarUrl", gender, date_of_birth AS "dateOfBirth",
        EXTRACT(YEAR FROM AGE(date_of_birth))::int AS age,
        skill_level AS "skillLevel", province, bio,
        created_at AS "createdAt", updated_at AS "updatedAt"
      FROM members 
      WHERE user_id = $1 
      LIMIT 1
    `;
    const { rows } = await this.pool.query<MemberEntity>(query, [userId]);
    return rows[0] || null;
  }

  async update(
    userId: string,
    data: UpdateMemberDto,
  ): Promise<MemberEntity | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (data.name !== undefined) {
      fields.push(`name = $${idx++}`);
      values.push(data.name);
    }
    if (data.title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(data.title);
    }
    if (data.company !== undefined) {
      fields.push(`company = $${idx++}`);
      values.push(data.company);
    }
    if (data.avatarUrl !== undefined) {
      fields.push(`avatar_url = $${idx++}`);
      values.push(data.avatarUrl);
    }
    if (data.gender !== undefined) {
      fields.push(`gender = $${idx++}`);
      values.push(data.gender);
    }
    if (data.dateOfBirth !== undefined) {
      fields.push(`date_of_birth = $${idx++}`);
      values.push(data.dateOfBirth);
    }
    if (data.skillLevel !== undefined) {
      fields.push(`skill_level = $${idx++}`);
      values.push(data.skillLevel);
    }
    if (data.province !== undefined) {
      fields.push(`province = $${idx++}`);
      values.push(data.province);
    }
    if (data.bio !== undefined) {
      fields.push(`bio = $${idx++}`);
      values.push(data.bio);
    }

    if (fields.length === 0) return this.findByUserId(userId);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(userId);

    const query = `
      UPDATE members 
      SET ${fields.join(', ')} 
      WHERE user_id = $${idx}
      RETURNING 
        id, user_id AS "userId", name, title, company, 
        avatar_url AS "avatarUrl", gender, date_of_birth AS "dateOfBirth",
        EXTRACT(YEAR FROM AGE(date_of_birth))::int AS age,
        skill_level AS "skillLevel", province, bio,
        created_at AS "createdAt", updated_at AS "updatedAt"
    `;

    const { rows } = await this.pool.query<MemberEntity>(query, values);
    return rows[0] || null;
  }

  async search(
    filters: SearchMemberDto,
    currentUserId: string,
  ): Promise<MemberEntity[]> {
    const { query, gender, skillLevel, province, minAge, maxAge } = filters;

    let sql = `
      SELECT 
        m.id, 
        m.user_id AS "userId", 
        m.name, 
        m.title, 
        m.company, 
        m.avatar_url AS "avatarUrl", 
        m.gender, 
        m.date_of_birth AS "dateOfBirth",
        EXTRACT(YEAR FROM AGE(m.date_of_birth))::int AS age,
        m.skill_level AS "skillLevel", 
        m.province, 
        m.bio,
        m.created_at AS "createdAt",
        COALESCE(c.status, 'none') AS "connectionStatus"
      FROM members m
      LEFT JOIN connections c ON 
        (c.sender_id = $1 AND c.receiver_id = m.user_id) OR 
        (c.receiver_id = $1 AND c.sender_id = m.user_id)
      WHERE m.user_id <> $1
    `;

    const params: any[] = [currentUserId];
    let paramIndex = 2;

    if (query) {
      sql += ` AND (m.name ILIKE $${paramIndex} OR m.title ILIKE $${paramIndex} OR m.company ILIKE $${paramIndex})`;
      params.push(`%${query}%`);
      paramIndex++;
    }

    if (gender) {
      sql += ` AND m.gender = $${paramIndex}`;
      params.push(gender);
      paramIndex++;
    }

    if (skillLevel) {
      sql += ` AND m.skill_level = $${paramIndex}`;
      params.push(skillLevel);
      paramIndex++;
    }

    if (province) {
      sql += ` AND m.province = $${paramIndex}`;
      params.push(province);
      paramIndex++;
    }

    if (minAge) {
      sql += ` AND EXTRACT(YEAR FROM AGE(m.date_of_birth)) >= $${paramIndex}`;
      params.push(minAge);
      paramIndex++;
    }

    if (maxAge) {
      sql += ` AND EXTRACT(YEAR FROM AGE(m.date_of_birth)) <= $${paramIndex}`;
      params.push(maxAge);
      paramIndex++;
    }

    sql += ` ORDER BY m.created_at DESC LIMIT 50;`;

    const { rows } = await this.pool.query<MemberEntity>(sql, params);
    return rows;
  }

  async getRecommendations(currentUserId: string): Promise<MemberEntity[]> {
    const query = `
      WITH current_user AS (
        SELECT province, skill_level, EXTRACT(YEAR FROM AGE(date_of_birth)) AS age
        FROM members
        WHERE user_id = $1
      )
      SELECT 
        m.id, 
        m.user_id AS "userId", 
        m.name, 
        m.title, 
        m.company, 
        m.avatar_url AS "avatarUrl", 
        m.gender, 
        m.date_of_birth AS "dateOfBirth",
        EXTRACT(YEAR FROM AGE(m.date_of_birth))::int AS age,
        m.skill_level AS "skillLevel", 
        m.province, 
        m.bio,
        m.created_at AS "createdAt",
        COALESCE(c.status, 'none') AS "connectionStatus",
        (
          (CASE WHEN m.province = cu.province THEN 40 ELSE 0 END) +
          (CASE WHEN m.skill_level = cu.skill_level THEN 30 ELSE 10 END) +
          (CASE WHEN ABS(EXTRACT(YEAR FROM AGE(m.date_of_birth)) - cu.age) <= 5 THEN 30 ELSE 10 END)
        ) AS "matchScore"
      FROM members m
      CROSS JOIN current_user cu
      LEFT JOIN connections c ON 
        (c.sender_id = $1 AND c.receiver_id = m.user_id) OR 
        (c.receiver_id = $1 AND c.sender_id = m.user_id)
      WHERE m.user_id <> $1 AND (c.status IS NULL OR c.status = 'none')
      ORDER BY "matchScore" DESC, m.created_at DESC
      LIMIT 20;
    `;

    const { rows } = await this.pool.query<MemberEntity>(query, [
      currentUserId,
    ]);
    return rows;
  }
}

// ==========================================
// 3. CONNECTIONS REPOSITORY (Social Graph)
// ==========================================
export class ConnectionsRepository {
  constructor(private readonly pool: Pool) {}

  async sendRequest(
    senderId: string,
    receiverId: string,
  ): Promise<ConnectionEntity> {
    const query = `
      INSERT INTO connections (sender_id, receiver_id, status)
      VALUES ($1, $2, 'pending')
      ON CONFLICT (sender_id, receiver_id) DO UPDATE SET status = 'pending'
      RETURNING id, sender_id AS "senderId", receiver_id AS "receiverId", status, created_at AS "createdAt"
    `;
    const { rows } = await this.pool.query<ConnectionEntity>(query, [
      senderId,
      receiverId,
    ]);
    return rows[0];
  }

  async respondRequest(
    connectionId: string,
    receiverId: string,
    status: 'accepted' | 'rejected',
  ): Promise<ConnectionEntity | null> {
    const query = `
      UPDATE connections
      SET status = $1
      WHERE id = $2 AND receiver_id = $3
      RETURNING id, sender_id AS "senderId", receiver_id AS "receiverId", status, created_at AS "createdAt"
    `;
    const { rows } = await this.pool.query<ConnectionEntity>(query, [
      status,
      connectionId,
      receiverId,
    ]);
    return rows[0] || null;
  }

  async listUserConnections(userId: string): Promise<any[]> {
    const query = `
      SELECT 
        c.id AS "connectionId",
        c.status,
        c.created_at AS "connectedAt",
        CASE WHEN c.sender_id = $1 THEN 'outgoing' ELSE 'incoming' END AS direction,
        m.user_id AS "userId",
        m.name,
        m.title,
        m.company,
        m.avatar_url AS "avatarUrl",
        m.province,
        m.skill_level AS "skillLevel"
      FROM connections c
      JOIN members m ON m.user_id = (CASE WHEN c.sender_id = $1 THEN c.receiver_id ELSE c.sender_id END)
      WHERE (c.sender_id = $1 OR c.receiver_id = $1)
      ORDER BY c.created_at DESC;
    `;
    const { rows } = await this.pool.query(query, [userId]);
    return rows;
  }
}

// ==========================================
// 4. DATABASE SERVICE ROOT
// ==========================================
@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;
  private readonly logger = new Logger(DatabaseService.name);

  // Repositories
  public users: UsersRepository;
  public members: MembersRepository;
  public connections: ConnectionsRepository;

  constructor(private configService: ConfigService) {
    this.pool = new Pool({
      connectionString: this.configService.get<string>(
        'DATABASE_URL',
        'postgresql://postgres:postgres@localhost:5432/nest_auth_db',
      ),
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    // Initialize all 3 repositories
    this.users = new UsersRepository(this.pool);
    this.members = new MembersRepository(this.pool);
    this.connections = new ConnectionsRepository(this.pool);
  }

  async onModuleInit() {
    try {
      const client = await this.pool.connect();
      this.logger.log(' Connected to PostgreSQL Database');
      client.release();
      await this.initSchema();
    } catch (err) {
      this.logger.error('❌ Failed to connect to PostgreSQL', err);
      throw err;
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }

  private async initSchema() {
    await this.pool.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      -- 1. Users Table (Identity & Authentication)
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(128) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- 2. Members Table (1:1 with users)
      CREATE TABLE IF NOT EXISTS members (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id VARCHAR(128) UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        title VARCHAR(255) DEFAULT 'Software Developer',
        company VARCHAR(255) DEFAULT 'Independent',
        avatar_url TEXT,
        gender VARCHAR(50) DEFAULT 'prefer_not_to_say',
        date_of_birth DATE NOT NULL DEFAULT '2000-01-01',
        skill_level VARCHAR(50) DEFAULT 'beginner',
        province VARCHAR(100) DEFAULT 'Phnom Penh',
        bio TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      -- 3. Connections Table (Social Graph)
      CREATE TABLE IF NOT EXISTS connections (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        sender_id VARCHAR(128) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        receiver_id VARCHAR(128) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT unique_connection UNIQUE(sender_id, receiver_id),
        CONSTRAINT no_self_connect CHECK (sender_id <> receiver_id)
      );

      -- 4. Search Filter Index
      CREATE INDEX IF NOT EXISTS idx_members_multi_filter 
      ON members (province, skill_level, gender);
    `);
  }
}
