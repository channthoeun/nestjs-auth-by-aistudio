import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

export interface UserRecord {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
}

export interface InsertUserInput {
  email: string;
  passwordHash: string;
  name: string;
}

export interface FindOneUserFilter {
  id?: string;
  email?: string;
}

// Dedicated Repository for the "users" table
class UsersRepository {
  constructor(private readonly pool: Pool) {}

  /**
   * Find a single user by id or email
   */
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

  /**
   * Insert a new user into the database
   */
  async insert(data: InsertUserInput): Promise<UserRecord> {
    const query = `
      INSERT INTO users (email, password_hash, name)
      VALUES ($1, $2, $3)
      RETURNING 
        id, 
        email, 
        password_hash AS "passwordHash", 
        name, 
        created_at AS "createdAt"
    `;

    const values = [data.email.toLowerCase(), data.passwordHash, data.name];
    const { rows } = await this.pool.query<UserRecord>(query, values);
    return rows[0];
  }
}

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool;
  private readonly logger = new Logger(DatabaseService.name);

  // Expose the users repository
  public users: UsersRepository;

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

    // Initialize repository with pool instance
    this.users = new UsersRepository(this.pool);
  }

  async onModuleInit() {
    try {
      const client = await this.pool.connect();
      this.logger.log(' Connected to PostgreSQL');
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

      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }
}
