import { Bot, LoaderCircle, RefreshCw, Send, UserRound } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader } from '@/app/components/ui/card';
import { sendAssistantMessage } from '../api/assistantApi';

const MAX_MESSAGE_LENGTH = 2_000;

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
}

const getErrorMessage = (error: unknown) =>
  error instanceof Error && error.message.trim()
    ? error.message
    : 'Não foi possível obter uma resposta do assistente. Tente novamente.';

export function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const nextMessageId = useRef(0);
  const sendingLock = useRef(false);
  const pendingMessage = useRef<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const conversationEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView?.({
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [errorMessage, isSending, messages]);

  const createMessage = (role: ChatMessage['role'], content: string): ChatMessage => ({
    id: ++nextMessageId.current,
    role,
    content,
  });

  const sendMessage = async (message: string, appendUserMessage: boolean) => {
    if (sendingLock.current) return;

    sendingLock.current = true;
    pendingMessage.current = message;
    setErrorMessage(null);
    setIsSending(true);

    if (appendUserMessage) {
      const userMessage = createMessage('user', message);
      setMessages((currentMessages) => [
        ...currentMessages,
        userMessage,
      ]);
      setDraft('');
    }

    try {
      const reply = await sendAssistantMessage(message);
      const assistantMessage = createMessage('assistant', reply.message);
      setMessages((currentMessages) => [
        ...currentMessages,
        assistantMessage,
      ]);
      pendingMessage.current = null;
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      sendingLock.current = false;
      setIsSending(false);
      const focusTextarea = () => textareaRef.current?.focus();

      if (typeof globalThis.requestAnimationFrame === 'function') {
        globalThis.requestAnimationFrame(focusTextarea);
      } else {
        globalThis.setTimeout(focusTextarea, 0);
      }
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedMessage = draft.trim();

    if (!normalizedMessage || normalizedMessage.length > MAX_MESSAGE_LENGTH) return;

    void sendMessage(normalizedMessage, true);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== 'Enter'
      || event.shiftKey
      || event.nativeEvent.isComposing
    ) {
      return;
    }

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  };

  const handleRetry = () => {
    const message = pendingMessage.current;
    if (!message || sendingLock.current) return;

    void sendMessage(message, false);
  };

  const isSubmitDisabled = isSending || !draft.trim();

  return (
    <div className="mx-auto flex h-full min-h-[32rem] w-full max-w-4xl flex-col gap-5">
      <header className="shrink-0">
        <h1 className="mb-2 text-2xl font-bold text-foreground">Assistente de IA</h1>
        <p className="text-muted-foreground">
          Envie uma mensagem e converse com o assistente do SGP.
        </p>
      </header>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <CardHeader className="shrink-0 bg-accent/40 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-primary p-2 text-primary-foreground">
              <Bot aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold text-foreground">Conversa</h2>
              <p className="text-sm text-muted-foreground">
                As mensagens ficam somente nesta tela.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex min-h-0 flex-1 flex-col p-0">
          <section
            aria-busy={isSending}
            aria-label="Conversa com o assistente de IA"
            aria-live="polite"
            aria-relevant="additions"
            className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
            role="log"
          >
            {messages.length === 0 && !isSending ? (
              <div className="flex h-full min-h-48 flex-col items-center justify-center px-4 text-center">
                <span className="mb-3 rounded-full bg-primary/10 p-3 text-primary">
                  <Bot aria-hidden="true" className="h-7 w-7" />
                </span>
                <p className="font-medium text-foreground">Nenhuma mensagem ainda</p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  Digite uma mensagem abaixo para iniciar a conversa.
                </p>
              </div>
            ) : (
              <ol className="space-y-4">
                {messages.map((message) => {
                  const isUser = message.role === 'user';
                  const AuthorIcon = isUser ? UserRound : Bot;
                  const authorLabel = isUser ? 'Você' : 'Assistente';

                  return (
                    <li
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                      key={message.id}
                    >
                      <article
                        aria-label={`Mensagem de ${authorLabel}`}
                        className={`max-w-[90%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[78%] ${
                          isUser
                            ? 'rounded-br-md bg-primary text-primary-foreground'
                            : 'rounded-bl-md border border-border bg-secondary text-secondary-foreground'
                        }`}
                      >
                        <div
                          className={`mb-1 flex items-center gap-1.5 text-xs font-semibold ${
                            isUser ? 'text-primary-foreground/90' : 'text-primary'
                          }`}
                        >
                          <AuthorIcon aria-hidden="true" className="h-3.5 w-3.5" />
                          {authorLabel}
                        </div>
                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed sm:text-base">
                          {message.content}
                        </p>
                      </article>
                    </li>
                  );
                })}

                {isSending && (
                  <li className="flex justify-start">
                    <div
                      className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-border bg-secondary px-4 py-3 text-sm text-muted-foreground"
                      role="status"
                    >
                      <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin text-primary" />
                      Assistente está respondendo…
                    </div>
                  </li>
                )}
              </ol>
            )}

            <div ref={conversationEndRef} />
          </section>

          <div className="shrink-0 border-t border-border bg-card p-3 sm:p-4">
            {errorMessage && (
              <div
                className="mb-3 flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive sm:flex-row sm:items-center sm:justify-between"
                role="alert"
              >
                <p>{errorMessage}</p>
                <Button
                  className="shrink-0 self-start sm:self-auto"
                  disabled={isSending}
                  onClick={handleRetry}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  Tentar novamente
                </Button>
              </div>
            )}

            <form className="space-y-2" onSubmit={handleSubmit}>
              <label className="sr-only" htmlFor="assistant-message">
                Mensagem
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  aria-describedby="assistant-message-help assistant-message-count"
                  className="min-h-12 max-h-36 flex-1 resize-y rounded-lg border border-border bg-input-background px-3 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={isSending}
                  id="assistant-message"
                  maxLength={MAX_MESSAGE_LENGTH}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  placeholder="Digite sua mensagem…"
                  ref={textareaRef}
                  rows={1}
                  value={draft}
                />
                <Button
                  aria-label="Enviar mensagem"
                  className="h-12 shrink-0 px-4"
                  disabled={isSubmitDisabled}
                  type="submit"
                >
                  <Send aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">Enviar</span>
                </Button>
              </div>
              <div className="flex items-start justify-between gap-3 text-xs text-muted-foreground">
                <p id="assistant-message-help">
                  Enter envia. Shift + Enter cria uma nova linha.
                </p>
                <p className="shrink-0" id="assistant-message-count">
                  {draft.length}/{MAX_MESSAGE_LENGTH}
                </p>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
