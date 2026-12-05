import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { z } from 'zod';
import { authOptions } from '@/lib/auth';

const requestSchema = z.object({
  key: z.string().min(1).max(512),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Missing or invalid key' }, { status: 400 });
  }

  const { key } = parsed.data;
  const accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
  const bucket = process.env.CLOUDFLARE_R2_BUCKET;
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
  const publicUrl = (process.env.CLOUDFLARE_R2_PUBLIC_URL || '').replace(/\/+$/, '');

  // If R2 S3 credentials aren't configured yet, fall back to the public R2 bucket URL when available
  if (!accountId || !bucket || !accessKeyId || !secretAccessKey) {
    if (publicUrl) {
      return NextResponse.json({ url: `${publicUrl}/${key.replace(/^\/+/, '')}` });
    }
    return NextResponse.json(
      { error: 'Cloudflare R2 credentials are not configured' },
      { status: 503 },
    );
  }

  try {
    const s3 = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    return NextResponse.json({ url: signedUrl });
  } catch (e) {
    console.error('Failed to generate R2 signed URL:', e);
    return NextResponse.json({ error: 'Failed to generate signed URL' }, { status: 500 });
  }
}
