"use client";

import { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { firestore } from "@/lib/firebase";
import { ChatMessage, SelectedChatroom } from "@/types/chat";
import MessageCard from "./MessageCard";
import MessageInput from "./MessageInput";

interface ChatRoomProps {
  selectedChatroom: SelectedChatroom;
  onBack?: () => void;
}

export default function ChatRoom({ selectedChatroom, onBack }: ChatRoomProps) {
  const { id: chatRoomId, myData: me, otherData: other } = selectedChatroom;
  const [message, setMessage] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!firestore || !chatRoomId) return;

    const q = query(
      collection(firestore, "messages"),
      where("chatRoomId", "==", chatRoomId),
      orderBy("time", "asc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatMessage, "id">),
        }));
        setMessages(list);
      },
      (error) => {
        console.error("Error listening to messages:", error.message);
      }
    );

    return () => unsubscribe();
  }, [chatRoomId]);

  const handleSend = async () => {
    const trimmed = message.trim();
    if ((!trimmed && !image) || !firestore) return;

    setSending(true);
    try {
      await addDoc(collection(firestore, "messages"), {
        chatRoomId,
        sender: me.id,
        content: trimmed,
        image: image ?? null,
        time: serverTimestamp(),
      });

      await updateDoc(doc(firestore, "chatrooms", chatRoomId), {
        lastMessage: trimmed || "Sent an image",
        timestamp: serverTimestamp(),
      });

      setMessage("");
      setImage(null);
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : "Failed to send message";
      toast.error(errMsg);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="flex h-full flex-1 flex-col bg-canvas">
      <header className="flex items-center gap-3 border-b border-hairline bg-white px-4 py-3.5 sm:px-6">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-hairline text-ink hover:bg-canvas md:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}

        <div className="relative flex-shrink-0">
          <img
            src={other.avatarUrl}
            alt={other.name}
            className="h-10 w-10 rounded-full border border-hairline bg-canvas object-cover"
          />
          {other.status === "online" && (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold tracking-tight text-ink">{other.name}</h2>
          <p className="flex items-center gap-1.5 text-xs text-muted">
            {other.status === "online" ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>Online</span>
              </>
            ) : (
              <span>Offline</span>
            )}
          </p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5 space-y-3 sm:px-6">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="rounded-full border border-hairline bg-white px-4 py-1.5 text-xs font-medium text-muted shadow-bubble">
              No messages yet — say hello to {other.name}
            </p>
          </div>
        ) : (
          messages.map((msg) => <MessageCard key={msg.id} message={msg} me={me} other={other} />)
        )}
      </div>

      <MessageInput
        chatRoomId={chatRoomId}
        message={message}
        setMessage={setMessage}
        image={image}
        setImage={setImage}
        sending={sending}
        onSend={handleSend}
      />
    </section>
  );
}
