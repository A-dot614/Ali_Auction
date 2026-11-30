import { useCallback, useEffect, useRef, useState, type FormEvent, type Ref } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { assistantApi } from '../../services/api/endpoints';
import type { AssistantAction, AssistantSource } from '../../types/api';

const STORAGE_KEY = 'aliauction.assistant.thread.v1';
const MAX_STORED_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 1000;

const DEFAULT_SUGGESTIONS = [
  'What auctions are live now?',
  'How do I place a bid?',
  'What are the fees?',
  'How do I sell?',
];

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: AssistantAction[];
  sources?: AssistantSource[];
}

function messageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === 'string' &&
    (record.role === 'user' || record.role === 'assistant') &&
    typeof record.content === 'string'
  );
}

function loadThread(): ChatMessage[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isChatMessage).slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

function SparkIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 2.5l1.3 3.7 3.7 1.3-3.7 1.3L9 12.5 7.7 8.8 4 7.5l3.7-1.3L9 2.5Z" />
      <path d="M15 12.5l.6 1.9 1.9.6-1.9.6L15 17.5l-.6-1.9-1.9-.6 1.9-.6.6-1.9Z" />
    </svg>
  );
}

function SendIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m2.8 10 14.4-6.2-4.1 12.4-3.1-5.2L2.8 10Z" />
      <path d="m10 11.2 7.2-7.4" />
    </svg>
  );
}

function CloseIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}

function ResetIcon({ className = 'size-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4.5 7.5A6 6 0 1 1 4 12" />
      <path d="M4.5 3.5v4h4" />
    </svg>
  );
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={index} className="font-semibold text-ink-900">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={index}
              className="rounded bg-cream-200/80 px-1 py-0.5 text-[12px] text-ink-800"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function MessageBody({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((block) => block.trim() !== '');

  return (
    <div className="space-y-2">
      {blocks.map((block, blockIndex) => {
        const lines = block.split('\n');
        const isBulletList = lines.every((line) => line.trim().startsWith('• '));

        if (isBulletList) {
          return (
            <ul key={blockIndex} className="space-y-1 pl-0.5">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="flex gap-1.5">
                  <span aria-hidden="true" className="text-brass-600">
                    •
                  </span>
                  <span>
                    <RichText text={line.trim().slice(2)} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={blockIndex}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 && <br />}
                <RichText text={line} />
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function AssistantAvatar() {
  return (
    <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-brand-700 text-brass-200">
      <SparkIcon className="size-3.5" />
    </span>
  );
}

function MessageBubble({
  message,
  onNavigate,
  innerRef,
}: {
  message: ChatMessage;
  onNavigate: () => void;
  innerRef?: Ref<HTMLDivElement>;
}) {
  const isUser = message.role === 'user';

  return (
    <div ref={innerRef} className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && <AssistantAvatar />}

      <div className={`max-w-[86%] ${isUser ? 'text-right' : ''}`}>
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-[13px] leading-6 ${
            isUser
              ? 'rounded-br-md bg-brand-700 text-cream-50'
              : 'rounded-bl-md border border-cream-200 bg-white text-ink-800'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-line text-left">{message.content}</p>
          ) : (
            <MessageBody text={message.content} />
          )}
        </div>

        {message.actions && message.actions.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.actions.map((action) => (
              <Link
                key={`${action.href}-${action.label}`}
                to={action.href}
                onClick={onNavigate}
                className="inline-flex items-center rounded-lg border border-cream-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
              >
                {action.label}
              </Link>
            ))}
          </div>
        )}

        {message.sources && message.sources.length > 0 && (
          <p className="mt-2 text-[10px] leading-4 text-ink-700/50">
            Sources:{' '}
            {message.sources.map((source, index) => (
              <span key={`${source.href}-${source.label}`}>
                {index > 0 && <span aria-hidden="true"> · </span>}
                <Link to={source.href} onClick={onNavigate} className="underline hover:text-brand-700">
                  {source.label}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

function TypingRow() {
  return (
    <div className="flex gap-2.5">
      <AssistantAvatar />
      <div
        className="rounded-2xl rounded-bl-md border border-cream-200 bg-white px-3.5 py-3"
        role="status"
      >
        <span className="sr-only">Assistant is typing</span>
        <span aria-hidden="true" className="flex items-center gap-1">
          <span className="size-1.5 animate-bounce rounded-full bg-brass-500 [animation-delay:-0.24s] motion-reduce:animate-none" />
          <span className="size-1.5 animate-bounce rounded-full bg-brass-500 [animation-delay:-0.12s] motion-reduce:animate-none" />
          <span className="size-1.5 animate-bounce rounded-full bg-brass-500 motion-reduce:animate-none" />
        </span>
      </div>
    </div>
  );
}

export function AssistantWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(loadThread);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>(DEFAULT_SUGGESTIONS);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastMessageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES)),
      );
    } catch {
      // Storage can be unavailable in private mode; chat still works in memory.
    }
  }, [messages]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !scrollRef.current) {
      return;
    }

    const node = scrollRef.current;
    const lastMessage = messages[messages.length - 1];
    const target = lastMessage?.role === 'assistant' ? lastMessageRef.current : null;
    const top = target ? Math.max(0, target.offsetTop - 8) : node.scrollHeight;

    if (typeof node.scrollTo === 'function') {
      node.scrollTo({ top, behavior: 'smooth' });
    } else {
      node.scrollTop = top;
    }
  }, [messages, loading, open]);

  const ask = useCallback(
    async (raw: string, options: { appendUser?: boolean } = {}) => {
      const text = raw.trim();

      if (text === '' || loading) {
        return;
      }

      const appendUser = options.appendUser !== false;

      if (appendUser) {
        setMessages((previous) => [
          ...previous,
          { id: messageId(), role: 'user', content: text },
        ]);
      }

      setInput('');
      setError(null);
      setFailedMessage(null);
      setLoading(true);

      try {
        const result = await assistantApi.chat({
          message: text,
          page: `${location.pathname}${location.search}`,
        });

        setMessages((previous) => [
          ...previous,
          {
            id: messageId(),
            role: 'assistant',
            content: result.reply,
            actions: result.actions,
            sources: result.sources,
          },
        ]);
        setSuggestions(result.suggestions.slice(0, 4));
      } catch {
        setError("I couldn't reach the assistant just now. Check your connection and try again.");
        setFailedMessage(text);
      } finally {
        setLoading(false);
      }
    },
    [loading, location.pathname, location.search],
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  const resetThread = () => {
    setMessages([]);
    setSuggestions(DEFAULT_SUGGESTIONS);
    setError(null);
    setFailedMessage(null);
    inputRef.current?.focus({ preventScroll: true });
  };

  const closePanel = () => setOpen(false);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open AliAuction assistant"
        aria-haspopup="dialog"
        className="group fixed bottom-5 right-5 z-50 inline-flex min-h-12 items-center gap-2.5 rounded-full border border-brass-300/60 bg-ink-900 py-2 pl-2 pr-4 text-cream-50 shadow-[var(--shadow-lift)] transition hover:-translate-y-0.5 hover:bg-ink-800 sm:bottom-6 sm:right-6"
      >
        <span className="relative grid size-8 place-items-center rounded-full bg-brass-400 text-ink-900">
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-brass-400/30 motion-reduce:animate-none"
          />
          <SparkIcon className="relative size-4" />
        </span>
        <span className="text-sm font-semibold">Ask Ali</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="AliAuction assistant"
      className="fixed inset-x-3 bottom-3 z-50 flex h-[min(78dvh,640px)] flex-col overflow-hidden rounded-3xl border border-cream-300 bg-cream-50 shadow-[var(--shadow-lift)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[600px] sm:w-[400px]"
    >
      <div className="relative bg-ink-900 px-4 pb-3.5 pt-4 text-cream-50">
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brass-400 text-ink-900">
            <SparkIcon className="size-4" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="font-display text-lg leading-none tracking-tight">Auction Assistant</p>
            <p className="mt-1 truncate text-[10px] uppercase tracking-[0.16em] text-cream-100/50">
              Grounded in AliAuction.ca
            </p>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={resetThread}
              aria-label="Start a new conversation"
              title="Start a new conversation"
              className="grid size-8 place-items-center rounded-full text-cream-100/70 transition hover:bg-white/10 hover:text-cream-50"
            >
              <ResetIcon />
            </button>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close assistant"
              className="grid size-8 place-items-center rounded-full text-cream-100/70 transition hover:bg-white/10 hover:text-cream-50"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brass-400/80 to-transparent"
        />
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className="relative flex-1 space-y-4 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 && (
          <>
            <div className="rounded-2xl border border-cream-200 bg-white p-4 shadow-[var(--shadow-card)]">
              <p className="eyebrow text-brand-700">Ask Ali</p>
              <h3 className="mt-1 font-display text-xl leading-tight text-ink-900">
                What can I help you find?
              </h3>
              <p className="mt-2 text-[13px] leading-5 text-ink-700/70">
                I know the live lots, bidding rules, fees, orders and how this project works.
              </p>
            </div>

            <div className="grid gap-2">
              {DEFAULT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void ask(suggestion)}
                  className="rounded-xl border border-cream-300 bg-white px-3 py-2 text-left text-[12px] font-medium text-ink-800 transition hover:border-brand-300 hover:bg-brand-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <p className="px-1 text-[10px] leading-4 text-ink-700/45">
              Answers are grounded in this build. I never share credentials or other buyers’ data.
            </p>
          </>
        )}

        {messages.map((message, index) => (
          <MessageBubble
            key={message.id}
            message={message}
            onNavigate={closePanel}
            innerRef={index === messages.length - 1 ? lastMessageRef : undefined}
          />
        ))}

        {loading && <TypingRow />}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-[12px] text-red-800">
            <p>{error}</p>
            {failedMessage && (
              <button
                type="button"
                onClick={() => void ask(failedMessage, { appendUser: false })}
                className="mt-1.5 font-semibold underline underline-offset-2 hover:text-red-900"
              >
                Retry
              </button>
            )}
          </div>
        )}
      </div>

      {messages.length > 0 && suggestions.length > 0 && !loading && (
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void ask(suggestion)}
              className="shrink-0 rounded-full border border-cream-300 bg-white px-2.5 py-1 text-[11px] font-medium text-ink-700 transition hover:border-brand-300 hover:text-brand-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="border-t border-cream-200 bg-white/80 p-3">
        <div className="flex items-end gap-2 rounded-2xl border border-cream-300 bg-white p-1.5 transition focus-within:border-brand-300 focus-within:ring-2 focus-within:ring-brand-100">
          <label htmlFor="assistant-message" className="sr-only">
            Ask the assistant
          </label>
          <input
            id="assistant-message"
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            maxLength={MAX_MESSAGE_LENGTH}
            autoComplete="off"
            placeholder="Ask about lots, bids, fees…"
            className="min-h-9 flex-1 border-0 bg-transparent px-2 text-[13px] text-ink-900 placeholder:text-ink-700/35 focus:outline-none"
          />
          <button
            type="submit"
            disabled={input.trim() === '' || loading}
            aria-label="Send message"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-brass-400 text-ink-900 transition hover:bg-brass-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <SendIcon />
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[10px] leading-4 text-ink-700/45">
          AI can be wrong — verify prices and dates on the lot page.
        </p>
      </form>
    </div>
  );
}
