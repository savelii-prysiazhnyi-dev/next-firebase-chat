"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { formatTimestamp } from "@/lib/formatTime";
import { ChatMessage, ChatUser } from "@/types/chat";

interface MessageCardProps {
  message: ChatMessage;
  me: ChatUser;
  other: ChatUser;
}

export default function MessageCard({ message, me, other }: MessageCardProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isFromMe = message.sender === me.id;
  const timeLabel = formatTimestamp(message.time);

  return (
    <>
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
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="block cursor-zoom-in p-1.5"
              >
                <img
                  src={message.image}
                  alt="Shared media"
                  className="max-h-64 w-auto rounded-xl object-cover transition hover:opacity-95"
                />
              </button>
            )}
            {message.content && <p className="px-4 py-2.5">{message.content}</p>}
          </div>

          {timeLabel && <span className="mt-1 px-1 text-[11px] text-muted">{timeLabel}</span>}
        </div>
      </div>

      {lightboxOpen && message.image && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close image preview"
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={message.image}
            alt="Full size preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-shell"
          />
        </div>
      )}
    </>
  );
}
