import { Pool } from 'pg';
import type { QueryResult, QueryResultRow } from 'pg';

const connectionString = process.env.DATABASE_URL || 'postgres://postgres:postgres@db:5432/commerceflow';

const pool = new Pool({ connectionString });

export async function query<T extends QueryResultRow = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<QueryResult<T>> {
  return pool.query<T>(sql, params);
}

export async function closePool(): Promise<void> {
  await pool.end();
}
