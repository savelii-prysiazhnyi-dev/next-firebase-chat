"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { LogOut, Search, Users, MessageSquare, X } from "lucide-react";
import toast from "react-hot-toast";
import { auth, firestore } from "@/lib/firebase";
import { formatTimestamp } from "@/lib/formatTime";
import { ChatroomDoc, ChatUser, SelectedChatroom } from "@/types/chat";
import UserCard from "./UserCard";

interface UsersSidebarProps {
  userData: ChatUser;
  selectedChatroomId: string | null;
  onSelectChatroom: (chatroom: SelectedChatroom) => void;
}

export default function UsersSidebar({
  userData,
  selectedChatroomId,
  onSelectChatroom,
}: UsersSidebarProps) {
  const [activeTab, setActiveTab] = useState<"chatrooms" | "users">("chatrooms");
  const [search, setSearch] = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [chatrooms, setChatrooms] = useState<ChatroomDoc[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!firestore) return;
    const q = query(collection(firestore, "users"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatUser, "id">),
        }));
        setUsers(list);
        setLoadingUsers(false);
      },
      () => setLoadingUsers(false)
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firestore || !userData.id) return;
    const q = query(
      collection(firestore, "chatrooms"),
      where("users", "array-contains", userData.id)
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ChatroomDoc, "id">),
        }));
        setChatrooms(list);
        setLoadingRooms(false);
      },
      () => setLoadingRooms(false)
    );
    return () => unsubscribe();
  }, [userData.id]);

  const openChatroom = (chatroom: ChatroomDoc) => {
    const otherId = chatroom.users.find((id) => id !== userData.id);
    if (!otherId) return;
    const otherData = chatroom.usersData[otherId];
    if (!otherData) return;

    onSelectChatroom({
      id: chatroom.id,
      myData: userData,
      otherData,
    });
  };

  const handleStartOrOpenChat = async (targetUser: ChatUser) => {
    if (!firestore) return;
    const sortedIds = [userData.id, targetUser.id].sort();
    const roomId = sortedIds.join("_");
    const roomRef = doc(firestore, "chatrooms", roomId);

    try {
      const existing = await getDoc(roomRef);
      if (existing.exists()) {
        openChatroom({
          id: existing.id,
          ...(existing.data() as Omit<ChatroomDoc, "id">),
        });
        setActiveTab("chatrooms");
        return;
      }

      const payload = {
        users: sortedIds,
        usersData: {
          [userData.id]: userData,
          [targetUser.id]: targetUser,
        },
        timestamp: serverTimestamp(),
        lastMessage: null,
      };

      await setDoc(roomRef, payload);
      onSelectChatroom({
        id: roomId,
        myData: userData,
        otherData: targetUser,
      });
      setActiveTab("chatrooms");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not open chatroom";
      toast.error(message);
    }
  };

  const handleLogout = async () => {
    if (!auth) return;
    try {
      if (firestore && userData.id) {
        await updateDoc(doc(firestore, "users", userData.id), {
          status: "offline",
        }).catch(() => {});
      }
      await signOut(auth);
      router.push("/login");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to sign out";
      toast.error(message);
    }
  };

  const filteredChatrooms = useMemo(() => {
    const term = search.trim().toLowerCase();
    return chatrooms.filter((room) => {
      const otherId = room.users.find((id) => id !== userData.id);
      const other = otherId ? room.usersData[otherId] : undefined;
      if (!other) return false;
      if (!term) return true;
      return (
        other.name.toLowerCase().includes(term) ||
        (room.lastMessage ?? "").toLowerCase().includes(term)
      );
    });
  }, [chatrooms, search, userData.id]);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (u.id === userData.id) return false;
      if (!term) return true;
      return u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term);
    });
  }, [users, search, userData.id]);

  return (
    <aside className="flex h-full w-full flex-col border-r border-hairline bg-white md:w-80 lg:w-[340px]">
      <div className="space-y-3.5 border-b border-hairline px-4 py-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={activeTab === "chatrooms" ? "Search messages..." : "Search people..."}
            className="w-full rounded-full border border-hairline bg-canvas/80 py-2.5 pl-10 pr-9 text-sm text-ink placeholder:text-muted/80 transition focus:border-obsidian/30 focus:bg-white focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:bg-hairline hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5 rounded-full border border-hairline bg-canvas p-1">
          <button
            type="button"
            onClick={() => setActiveTab("chatrooms")}
            className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition ${
              activeTab === "chatrooms"
                ? "bg-obsidian text-white shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Messages</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition ${
              activeTab === "users"
                ? "bg-obsidian text-white shadow-sm"
                : "text-muted hover:text-ink"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>People</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1">
        {activeTab === "chatrooms" ? (
          loadingRooms ? (
            <div className="space-y-2 px-1 py-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 rounded-2xl p-2.5">
                  <div className="h-11 w-11 animate-pulse rounded-full bg-canvas" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-28 animate-pulse rounded-full bg-canvas" />
                    <div className="h-3 w-36 animate-pulse rounded-full bg-canvas" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredChatrooms.length === 0 ? (
            <div className="flex h-44 flex-col items-center justify-center px-4 text-center">
              <p className="text-sm font-medium text-ink">No chats yet</p>
              <p className="mt-1 text-xs text-muted">
                Switch to People to start a new conversation.
              </p>
            </div>
          ) : (
            filteredChatrooms.map((room) => {
              const otherId = room.users.find((id) => id !== userData.id);
              const other = otherId ? room.usersData[otherId] : undefined;
              if (!other) return null;
              return (
                <UserCard
                  key={room.id}
                  name={other.name}
                  avatarUrl={other.avatarUrl}
                  subtitle={room.lastMessage || "Start a conversation"}
                  time={formatTimestamp(room.timestamp)}
                  online={other.status === "online"}
                  selected={selectedChatroomId === room.id}
                  onClick={() => openChatroom(room)}
                />
              );
            })
          )
        ) : loadingUsers ? (
          <div className="space-y-2 px-1 py-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-2xl p-2.5">
                <div className="h-11 w-11 animate-pulse rounded-full bg-canvas" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 w-28 animate-pulse rounded-full bg-canvas" />
                  <div className="h-3 w-24 animate-pulse rounded-full bg-canvas" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="flex h-44 flex-col items-center justify-center px-4 text-center">
            <p className="text-sm font-medium text-ink">No users found</p>
            <p className="mt-1 text-xs text-muted">Try another search query.</p>
          </div>
        ) : (
          filteredUsers.map((u) => (
            <UserCard
              key={u.id}
              name={u.name}
              avatarUrl={u.avatarUrl}
              subtitle={u.email}
              online={u.status === "online"}
              onClick={() => void handleStartOrOpenChat(u)}
            />
          ))
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hairline bg-canvas/40 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src={userData.avatarUrl}
            alt={userData.name}
            className="h-9 w-9 rounded-full border border-hairline bg-white object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink">{userData.name}</p>
            <p className="truncate text-[11px] text-muted">{userData.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          title="Sign out"
          className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-hairline bg-white text-muted transition hover:border-obsidian hover:bg-obsidian hover:text-white"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
