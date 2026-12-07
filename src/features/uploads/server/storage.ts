import 'server-only';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '@/lib/env';
import { badRequest, HttpError } from '@/lib/http';
import { MAX_IMAGE_BYTES, type ImageFolder } from '@/features/uploads/model';

const SIGNED_URL_TTL_SECONDS = 60 * 60;

interface ImageType {
  mime: string;
  ext: string;
  matches: (b: Uint8Array) => boolean;
}

const ascii = (b: Uint8Array, start: number, text: string) =>
  [...text].every((ch, i) => b[start + i] === ch.charCodeAt(0));

const IMAGE_TYPES: ImageType[] = [
  {
    mime: 'image/jpeg',
    ext: 'jpg',
    matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  { mime: 'image/png', ext: 'png', matches: (b) => b[0] === 0x89 && ascii(b, 1, 'PNG\r\n\x1a\n') },
  { mime: 'image/gif', ext: 'gif', matches: (b) => ascii(b, 0, 'GIF87a') || ascii(b, 0, 'GIF89a') },
  { mime: 'image/webp', ext: 'webp', matches: (b) => ascii(b, 0, 'RIFF') && ascii(b, 8, 'WEBP') },
  {
    mime: 'image/avif',
    ext: 'avif',
    matches: (b) => ascii(b, 4, 'ftyp') && (ascii(b, 8, 'avif') || ascii(b, 8, 'avis')),
  },
];
const SNIFF_BYTES = 12;

const tooLarge = () => new HttpError(413, `Image exceeds ${MAX_IMAGE_BYTES / 1024 / 1024}MB limit`);
const unsupported = () => badRequest('Unsupported image format');

let client: S3Client | null = null;
function s3(): S3Client {
  client ??= new S3Client({
    region: 'auto',
    endpoint: `https://${env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env.CLOUDFLARE_R2_ACCESS_KEY_ID,
      secretAccessKey: env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
    },
  });
  return client;
}

const detect = (bytes: Uint8Array) => IMAGE_TYPES.find((t) => t.matches(bytes));

/** Reads the stream, rejecting non-images after the first bytes and oversize bodies as soon as they exceed the limit. */
async function readImage(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let type: ImageType | undefined;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_IMAGE_BYTES) throw tooLarge();
      chunks.push(value);
      if (!type && size >= SNIFF_BYTES) {
        type = detect(Buffer.concat(chunks));
        if (!type) throw unsupported();
      }
    }
  } catch (error) {
    await reader.cancel();
    throw error;
  }
  if (size === 0) throw badRequest('No file uploaded');
  const bytes = Buffer.concat(chunks);
  type ??= detect(bytes);
  if (!type) throw unsupported();
  return { bytes, type };
}

/**
 * Stores an image in R2 and returns its object key (what image columns store).
 * The type is detected from the bytes; `declaredSize` (Content-Length) lets oversize uploads fail before reading.
 */
export async function uploadImage(
  body: ReadableStream<Uint8Array> | null,
  { folder, declaredSize }: { folder: ImageFolder; declaredSize?: number | null },
): Promise<string> {
  if (!body) throw badRequest('No file uploaded');
  if (declaredSize && declaredSize > MAX_IMAGE_BYTES) throw tooLarge();
  const { bytes, type } = await readImage(body);
  const key = `${folder}/${crypto.randomUUID()}.${type.ext}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: env.CLOUDFLARE_R2_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: type.mime,
    }),
  );
  return key;
}

const isExternalUrl = (value: string) => /^https?:\/\//i.test(value);

/** Turns a stored image value (R2 key or legacy full URL) into a URL the browser can load. */
export async function resolveImageUrl(keyOrUrl: string | null | undefined): Promise<string | null> {
  return keyOrUrl ? imageUrl(keyOrUrl) : null;
}

/** `resolveImageUrl` for a value known to be set, e.g. a key just returned by `uploadImage`. */
export async function imageUrl(keyOrUrl: string): Promise<string> {
  if (isExternalUrl(keyOrUrl)) return keyOrUrl;
  const publicBase = env.CLOUDFLARE_R2_PUBLIC_URL?.replace(/\/+$/, '');
  if (publicBase) return `${publicBase}/${keyOrUrl}`;
  return getSignedUrl(
    s3(),
    new GetObjectCommand({ Bucket: env.CLOUDFLARE_R2_BUCKET, Key: keyOrUrl }),
    { expiresIn: SIGNED_URL_TTL_SECONDS },
  );
}
