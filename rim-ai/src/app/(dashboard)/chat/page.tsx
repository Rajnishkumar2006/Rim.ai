import { ChatSidebar } from '@/components/chat/sidebar';
import { ChatWindow } from '@/components/chat/chat-window';

export default function ChatPage() {
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      <ChatSidebar />
      <ChatWindow />
    </div>
  );
}
