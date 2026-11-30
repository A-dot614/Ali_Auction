import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { Button } from '../../components/ui/Button';
import { EmptyState, RequestError, Spinner } from '../../components/ui/Feedback';
import { useToast } from '../../components/ui/Toast';
import { isApiClientError } from '../../services/api/client';
import { messagesApi } from '../../services/api/endpoints';

export function MessagesPage() {
  useDocumentTitle('Messages');
  const queryClient = useQueryClient();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [body, setBody] = useState('');

  const conversations = useQuery({ queryKey: ['conversations'], queryFn: ({ signal }) => messagesApi.list(signal) });
  const activeId = selectedId ?? conversations.data?.data[0]?.id ?? null;

  const thread = useQuery({
    queryKey: ['conversation', activeId],
    queryFn: ({ signal }) => messagesApi.show(activeId!, signal),
    enabled: activeId !== null,
  });

  const reply = useMutation({
    mutationFn: () => messagesApi.reply(activeId!, body.trim()),
    onSuccess: async () => {
      setBody('');
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['conversation', activeId] }),
        queryClient.invalidateQueries({ queryKey: ['conversations'] }),
      ]);
    },
    onError: (error: unknown) =>
      toast.error(isApiClientError(error) ? error.message : 'Could not send your message.'),
  });

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="eyebrow text-brass-600">Inbox</p>
        <h1 className="font-display mt-2 text-3xl leading-tight text-ink-900">Messages</h1>
        <p className="mt-1.5 text-sm text-ink-700/55">Buyer and seller conversations about listings.</p>
      </header>

      {conversations.isPending && <Spinner label="Loading conversations" />}
      {conversations.isError && (
        <RequestError message="Could not load messages." error={conversations.error} onRetry={() => void conversations.refetch()} />
      )}

      {conversations.isSuccess && conversations.data.data.length === 0 && (
        <EmptyState title="No conversations yet">
          <p className="text-sm text-ink-700/55">Open a listing and choose “Message the seller” to start a thread.</p>
        </EmptyState>
      )}

      {conversations.isSuccess && conversations.data.data.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
          <aside className="surface max-h-[70vh] overflow-y-auto p-2">
            {conversations.data.data.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => setSelectedId(conversation.id)}
                className={`mb-1 flex w-full items-start gap-3 rounded-xl p-3 text-left transition ${
                  activeId === conversation.id ? 'bg-brand-50' : 'hover:bg-cream-100'
                }`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink-900 text-xs font-bold text-brass-300">
                  {(conversation.other_party?.name ?? 'A').slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-ink-900">
                      {conversation.other_party?.name ?? 'Marketplace user'}
                    </span>
                    {conversation.unread_count > 0 && (
                      <span className="rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
                        {conversation.unread_count}
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-ink-700/55">{conversation.subject}</span>
                </span>
              </button>
            ))}
          </aside>

          <section className="surface flex min-h-[60vh] flex-col">
            {thread.isPending && <div className="p-6"><Spinner label="Loading thread" /></div>}
            {thread.isError && <div className="p-6"><p className="text-sm text-red-600">Could not load this conversation.</p></div>}
            {thread.data && (
              <>
                <div className="border-b border-cream-200 px-5 py-4">
                  <p className="font-display text-lg text-ink-900">{thread.data.other_party?.name ?? 'Conversation'}</p>
                  <p className="text-xs text-ink-700/50">{thread.data.listing?.title ?? thread.data.subject}</p>
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
                  {thread.data.messages.map((message) => (
                    <div
                      key={message.id}
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                        message.is_mine
                          ? 'ml-auto bg-brand-700 text-cream-50'
                          : 'bg-cream-100 text-ink-900'
                      }`}
                    >
                      <p className="whitespace-pre-line">{message.body}</p>
                      <p className={`mt-1 text-[10px] ${message.is_mine ? 'text-cream-100/60' : 'text-ink-700/45'}`}>
                        {new Date(message.created_at).toLocaleString('en-CA')}
                      </p>
                    </div>
                  ))}
                </div>
                <form
                  className="flex gap-2 border-t border-cream-200 p-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (body.trim()) {
                      reply.mutate();
                    }
                  }}
                >
                  <textarea
                    aria-label="Reply"
                    rows={2}
                    required
                    maxLength={4000}
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    placeholder="Write a reply…"
                    className="min-h-11 flex-1 rounded-xl border border-cream-300 bg-white px-3 py-2 text-sm"
                  />
                  <Button type="submit" isLoading={reply.isPending}>Send</Button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
