"use client";

import { formatTimestamp } from "@/lib/formatTime";
import { ChatMessage, ChatUser } from "@/types/chat";

interface MessageCardProps {
  message: ChatMessage;
  me: ChatUser;
  other: ChatUser;
}

export default function MessageCard({ message, me, other }: MessageCardProps) {
  const isFromMe = message.sender === me.id;
  const timeLabel = formatTimestamp(message.time);

  return (
    <div
      className={`animate-message-in flex items-end gap-2.5 ${
        isFromMe ? "justify-end" : "justify-start"
      }`}
    >
      {!isFromMe && (
        <img
          src={other.avatarUrl}
          alt={other.name}
          className="mb-5 h-7 w-7 flex-shrink-0 rounded-full border border-hairline bg-white object-cover"
        />
      )}

      <div
        className={`flex max-w-[78%] flex-col sm:max-w-[68%] ${
          isFromMe ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`overflow-hidden break-words text-sm leading-relaxed ${
            isFromMe
              ? "rounded-2xl rounded-br-md border border-hairline bg-white text-ink shadow-bubble"
              : "rounded-2xl rounded-bl-md bg-obsidian text-white shadow-bubble"
          }`}
        >
          {message.image && (
            <a
              href={message.image}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-1.5"
            >
              <img
                src={message.image}
                alt="Shared media"
                className="max-h-64 w-auto rounded-xl object-cover"
              />
            </a>
          )}
          {message.content && <p className="px-4 py-2.5">{message.content}</p>}
        </div>

        {timeLabel && <span className="mt-1 px-1 text-[11px] text-muted">{timeLabel}</span>}
      </div>
    </div>
  );
}
