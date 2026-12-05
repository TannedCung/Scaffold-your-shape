import { safeCallbackPath } from '@/config/site';
import { SignInCard } from '@/features/profile/components/SignInCard';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[]; error?: string | string[] }>;
}) {
  const { callbackUrl, error } = await searchParams;
  const target = safeCallbackPath(typeof callbackUrl === 'string' ? callbackUrl : null);
  // NextAuth sends failed sign-ins back here with ?error=<code>.
  return <SignInCard callbackUrl={target} failed={error !== undefined} />;
}
