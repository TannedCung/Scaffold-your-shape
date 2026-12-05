import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { db, executeRawSql } from '@/lib/legacyDb';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (profileError || profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { migrationFile } = await request.json();

    if (!migrationFile || typeof migrationFile !== 'string') {
      return NextResponse.json({ error: 'Missing migration file' }, { status: 400 });
    }

    const migrationsDir = path.join(process.cwd(), 'db', 'migrations');
    const migrationPath = path.resolve(migrationsDir, migrationFile);

    if (!migrationPath.startsWith(migrationsDir + path.sep)) {
      return NextResponse.json({ error: 'Invalid migration path' }, { status: 400 });
    }

    if (!fs.existsSync(migrationPath)) {
      return NextResponse.json({ error: 'Migration file not found' }, { status: 404 });
    }

    const sqlText = fs.readFileSync(migrationPath, 'utf8');
    const result = await executeRawSql(sqlText);

    return NextResponse.json({
      success: true,
      message: `Migration ${migrationFile} applied successfully`,
      result,
    });
  } catch (error) {
    console.error('Error applying migration:', error);
    return NextResponse.json({ error: 'Failed to execute migration' }, { status: 500 });
  }
}
