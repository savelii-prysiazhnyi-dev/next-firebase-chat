import { Timestamp } from "firebase/firestore";

export interface ChatUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  status?: "online" | "offline";
}

export interface ChatroomDoc {
  id: string;
  users: string[];
  usersData: Record<string, ChatUser>;
  lastMessage: string | null;
  timestamp?: Timestamp | null;
}

export interface SelectedChatroom {
  id: string;
  myData: ChatUser;
  otherData: ChatUser;
}

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  sender: string;
  content: string;
  image?: string | null;
  time?: Timestamp | null;
}
