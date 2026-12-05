import { SignInCard } from '@/features/profile/components/SignInCard';

const DEFAULT_LANDING = '/dashboard';

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[]; error?: string | string[] }>;
}) {
  const { callbackUrl, error } = await searchParams;
  const target =
    typeof callbackUrl === 'string' && callbackUrl.startsWith('/') && !callbackUrl.startsWith('//')
      ? callbackUrl
      : DEFAULT_LANDING;
  // NextAuth sends failed sign-ins back here with ?error=<code>.
  return <SignInCard callbackUrl={target} failed={error !== undefined} />;
}
