"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { AlertCircle, Loader2, MessageSquareText } from "lucide-react";
import { auth, firestore, isFirebaseConfigured } from "@/lib/firebase";
import { ChatUser, SelectedChatroom } from "@/types/chat";
import ChatRoom from "./components/ChatRoom";
import UsersSidebar from "./components/UsersSidebar";

export default function HomePage() {
  const [user, setUser] = useState<ChatUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedChatroom, setSelectedChatroom] = useState<SelectedChatroom | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !firestore) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        router.push("/login");
        return;
      }

      try {
        const snap = await getDoc(doc(firestore!, "users", firebaseUser.uid));
        if (snap.exists()) {
          setUser({ id: snap.id, ...(snap.data() as Omit<ChatUser, "id">) });
        } else {
          router.push("/login");
        }
      } catch (error: unknown) {
        console.error("Failed to fetch user profile:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (!isFirebaseConfigured) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="app-shell w-full max-w-md rounded-[28px] border border-white/75 p-2.5 shadow-shell">
          <div className="rounded-[22px] border border-hairline bg-white p-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-obsidian text-white">
              <AlertCircle className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-semibold text-ink">Firebase Configuration Needed</h1>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Add your{" "}
              <code className="rounded bg-canvas px-1.5 py-0.5 text-ink">
                NEXT_PUBLIC_FIREBASE_*
              </code>{" "}
              environment variables (see{" "}
              <code className="rounded bg-canvas px-1.5 py-0.5 text-ink">README.md</code>) and
              restart the server.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (loading || !user) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="app-shell flex items-center gap-3 rounded-full border border-white/75 px-6 py-3 shadow-shell">
          <Loader2 className="h-4 w-4 animate-spin text-obsidian" />
          <span className="text-sm font-medium text-ink">Loading workspace...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-2.5 sm:p-5 lg:p-7">
      <div className="app-shell flex h-[calc(100vh-1.25rem)] sm:h-[calc(100vh-2.5rem)] lg:h-[calc(100vh-3.5rem)] w-full max-w-6xl overflow-hidden rounded-[28px] border border-white/75 p-2 shadow-shell">
        <div className="flex h-full w-full overflow-hidden rounded-[22px] border border-hairline bg-white">
          <div className={`${selectedChatroom ? "hidden md:flex" : "flex"} w-full md:w-auto`}>
            <UsersSidebar
              userData={user}
              selectedChatroomId={selectedChatroom?.id ?? null}
              onSelectChatroom={setSelectedChatroom}
            />
          </div>

          <div className={`${selectedChatroom ? "flex" : "hidden md:flex"} flex-1 min-w-0`}>
            {selectedChatroom ? (
              <ChatRoom
                selectedChatroom={selectedChatroom}
                onBack={() => setSelectedChatroom(null)}
              />
            ) : (
              <section className="flex flex-1 flex-col items-center justify-center bg-canvas px-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-hairline bg-white text-obsidian shadow-bubble">
                  <MessageSquareText className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-semibold tracking-tight text-ink">
                  Welcome, {user.name}
                </h2>
                <p className="mt-1 max-w-xs text-sm text-muted">
                  Choose a conversation or switch to People to start chatting with text, images, and
                  emojis.
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
