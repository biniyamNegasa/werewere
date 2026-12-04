import PropTypes from "prop-types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";

export default function ChatList({
  chats,
  onSelectChat,
  activeChat,
  searchQuery,
  onClearSearch,
  onStartNewChat,
}) {
  if (!chats || chats.length === 0) {
    if (searchQuery) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-center p-6">
          <p className="text-foreground font-medium">
            No chats matching “{searchQuery}”
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Try a different username or clear the filter.
          </p>
          {onClearSearch && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearSearch}
              className="mt-4"
            >
              Clear search
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-64 text-center p-6">
        <div className="w-14 h-14 bg-brand-subtle rounded-full flex items-center justify-center mb-4">
          <MessageCircle
            className="w-7 h-7 text-brand-text"
            aria-hidden="true"
          />
        </div>
        <p className="text-foreground font-medium">No conversations yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Start a direct chat with anyone by username.
        </p>
        {onStartNewChat && (
          <Button
            type="button"
            size="sm"
            onClick={onStartNewChat}
            className="mt-4 bg-brand hover:bg-brand-hover text-brand-foreground"
          >
            Start a new chat
          </Button>
        )}
      </div>
    );
  }

  const getInitials = (user) => {
    if (user?.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return user?.email?.substring(0, 2).toUpperCase() || "??";
  };

  const getLastMessageTime = (chat) => {
    if (chat.last_message) {
      return formatDistanceToNow(new Date(chat.last_message.created_at), {
        addSuffix: true,
      });
    }
    return "";
  };

  const getLastMessagePreview = (chat) => {
    if (chat.last_message?.body) {
      return chat.last_message.body;
    }
    return "No messages yet";
  };

  return (
    <div className="p-2 space-y-1" role="list" aria-label="Conversations">
      {chats.map((chat) => {
        const otherUser = chat.users[0];
        const displayName = otherUser?.username || "deleted account";
        const isActive = chat.id === activeChat?.id;

        return (
          <button
            key={chat.id}
            type="button"
            role="listitem"
            onClick={() => onSelectChat(chat)}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "w-full text-start flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "bg-brand-subtle ring-1 ring-brand-border"
                : "hover:bg-accent",
            )}
          >
            <Avatar className="w-11 h-11 shrink-0 border border-brand-border">
              <AvatarFallback className="bg-brand-subtle text-brand-text font-medium">
                {getInitials(otherUser)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-foreground truncate">
                  {displayName}
                </span>
                <span className="text-xs text-muted-foreground shrink-0 tabular-nums">
                  {getLastMessageTime(chat)}
                </span>
              </div>
              <p className="text-sm text-muted-foreground truncate mt-0.5">
                {getLastMessagePreview(chat)}
              </p>
            </div>

            {chat.unread_count > 0 && (
              <Badge className="bg-brand text-brand-foreground tabular-nums shrink-0">
                <span aria-hidden="true">{chat.unread_count}</span>
                <span className="sr-only">
                  {chat.unread_count} unread{" "}
                  {chat.unread_count === 1 ? "message" : "messages"}
                </span>
              </Badge>
            )}
          </button>
        );
      })}
    </div>
  );
}

ChatList.propTypes = {
  chats: PropTypes.array.isRequired,
  onSelectChat: PropTypes.func.isRequired,
  activeChat: PropTypes.object,
  searchQuery: PropTypes.string,
  onClearSearch: PropTypes.func,
  onStartNewChat: PropTypes.func,
};
