import { route } from '@/lib/http';
import { AssistantMessageInput } from '@/features/assistant/model';
import { streamPiliReply } from '@/features/assistant/server/pili';

export const POST = route(
  { auth: 'user', body: AssistantMessageInput },
  ({ user, body, request }) => streamPiliReply(user.id, body.message, request.signal),
);
