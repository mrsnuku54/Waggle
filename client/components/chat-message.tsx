import { cn } from '@/lib/utils'
import type { ChatMessage } from '@/hooks/use-realtime-chat'

interface ChatMessageItemProps {
  message: ChatMessage
  isOwnMessage: boolean
  showHeader: boolean
}

export const ChatMessageItem = ({
  message,
  isOwnMessage,
  showHeader,
}: ChatMessageItemProps) => {
  return (
    <div
      className={`mt-2 flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={cn('flex w-fit max-w-[80%] flex-col gap-1', {
          'items-end': isOwnMessage,
        })}
      >
        {showHeader && (
          <div
            className={cn('flex items-center gap-2 px-1.5 text-[11px]', {
              'flex-row-reverse justify-end': isOwnMessage,
            })}
          >
            <span className="font-bold tracking-wide text-violet-200/90">
              {message.user.name}
            </span>
            <span className="text-violet-200/50">
              {new Date(message.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
              })}
            </span>
          </div>
        )}
        <div
          className={cn(
            'w-fit rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm',
            isOwnMessage
              ? 'rounded-br-sm border border-amber-300 bg-amber-300 font-semibold text-slate-950'
              : 'rounded-bl-sm border border-violet-300/25 bg-slate-900/90 font-medium text-violet-50',
          )}
        >
          {message.content}
        </div>
      </div>
    </div>
  )
}
