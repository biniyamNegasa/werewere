import PropTypes from "prop-types";
import { Link } from "@inertiajs/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";
import { chats_path } from "@/routes";
import { formatDistanceToNowStrict } from "date-fns";
import { useChatStore } from "@/stores/chatStore";

export default function ContactList({
  contacts,
  setActiveList,
  searchQuery,
  onClearSearch,
  onStartNewChat,
}) {
  const presence = useChatStore((state) => state.presence);

  if (!contacts || contacts.length === 0) {
    if (searchQuery) {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-center p-6">
          <p className="text-foreground font-medium">
            No contacts matching “{searchQuery}”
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
          <Users className="w-7 h-7 text-brand-text" aria-hidden="true" />
        </div>
        <p className="text-foreground font-medium">No contacts yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Find people to start a chat and add them to your contacts.
        </p>
        {onStartNewChat && (
          <Button
            type="button"
            size="sm"
            onClick={onStartNewChat}
            className="mt-4 bg-brand hover:bg-brand-hover text-brand-foreground"
          >
            Find people
          </Button>
        )}
      </div>
    );
  }

  const getInitials = (contact) => {
    if (contact.username) {
      return contact.username.substring(0, 2).toUpperCase();
    }
    return (contact.email || "??").substring(0, 2).toUpperCase();
  };

  const displayStatus = (contact) => {
    const currentContactPresence = presence[contact.id] || contact;

    if (currentContactPresence?.status === "online") {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium text-xs">
          <span
            className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
            aria-hidden="true"
          />
          Online
        </span>
      );
    } else if (currentContactPresence?.last_seen_at) {
      const lastSeen = new Date(currentContactPresence.last_seen_at);
      const distance = formatDistanceToNowStrict(lastSeen, { addSuffix: true });
      return (
        <span className="text-muted-foreground text-xs">
          Last seen {distance}
        </span>
      );
    }
    return <span className="text-muted-foreground text-xs">&nbsp;</span>;
  };

  return (
    <div className="p-2 space-y-1" role="list" aria-label="Contacts">
      {contacts.map((contact) => (
        <Link
          key={contact.id}
          href={chats_path()}
          method="post"
          data={{ user_id: contact.id }}
          as="button"
          role="listitem"
          className="w-full text-start rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
          preserveScroll
          onSuccess={() => setActiveList("chats")}
        >
          <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors">
            <Avatar className="w-11 h-11 shrink-0 border border-brand-border">
              <AvatarFallback className="bg-brand-subtle text-brand-text font-medium">
                {getInitials(contact)}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0 flex flex-col">
              <span className="font-medium text-foreground truncate">
                {contact.username}
              </span>
              {displayStatus(contact)}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

ContactList.propTypes = {
  contacts: PropTypes.array.isRequired,
  setActiveList: PropTypes.func.isRequired,
  searchQuery: PropTypes.string,
  onClearSearch: PropTypes.func,
  onStartNewChat: PropTypes.func,
};
