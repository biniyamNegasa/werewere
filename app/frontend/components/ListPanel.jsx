import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Menu, Plus, X } from "lucide-react";
import NewChatModal from "@/components/NewChatModal";
import ChatList from "@/components/ChatList";
import ContactList from "@/components/ContactList";
import SettingsPanel from "@/components/SettingsPanel";
import { useChatStore } from "@/stores/chatStore";

export default function ListPanel({
  activeList,
  setActiveList,
  onMobileMenuToggle,
  activeChat,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);

  const chats = useChatStore((state) => state.chats);
  const currentUser = useChatStore((state) => state.currentUser);
  const contacts = useChatStore((state) => state.contacts);
  const setActiveChat = useChatStore((state) => state.setActiveChat);

  // Reset filter when switching sidebar sections
  useEffect(() => {
    setSearchQuery("");
  }, [activeList]);

  const processedChats = useMemo(() => {
    if (!currentUser) return [];
    return chats.map((chat) => ({
      ...chat,
      users: Array.isArray(chat.users)
        ? chat.users.filter((user) => user.id !== currentUser.id)
        : [],
    }));
  }, [chats, currentUser]);

  const getTitle = () => {
    switch (activeList) {
      case "contacts":
        return "Contacts";
      case "settings":
        return "Settings";
      default:
        return "Chats";
    }
  };

  const trimmedQuery = searchQuery.trim();

  const filteredChats = processedChats.filter((chat) => {
    if (!trimmedQuery) return true;
    const otherUser = chat.users[0];
    const searchTerm = trimmedQuery.toLowerCase();
    return (
      otherUser?.username?.toLowerCase().includes(searchTerm) ||
      otherUser?.email?.toLowerCase().includes(searchTerm) ||
      chat.name?.toLowerCase().includes(searchTerm)
    );
  });

  const filteredContacts = contacts.filter((contact) => {
    if (!trimmedQuery) return true;
    const searchTerm = trimmedQuery.toLowerCase();
    return (
      contact.username?.toLowerCase().includes(searchTerm) ||
      contact.email?.toLowerCase().includes(searchTerm)
    );
  });

  return (
    <div className="h-full flex flex-col bg-card w-full min-w-0">
      <header className="p-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onMobileMenuToggle}
              aria-label="Open navigation menu"
              className="md:hidden shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </Button>
            <h1 className="text-xl font-semibold text-foreground truncate">
              {getTitle()}
            </h1>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => setIsNewChatOpen(true)}
            aria-label="Start new chat"
            title="Start new chat"
            className="text-brand-text hover:bg-brand-subtle hover:text-brand-text shrink-0"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>

        {(activeList === "chats" || activeList === "contacts") && (
          <div className="relative">
            <Search
              className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="search"
              enterKeyHint="search"
              aria-label={`Search ${activeList}`}
              placeholder={`Search ${activeList}…`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ps-9 pe-9 bg-background border-border"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute end-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {activeList === "chats" && (
          <ChatList
            chats={filteredChats}
            onSelectChat={(chat) => setActiveChat(chat.id)}
            activeChat={activeChat}
            searchQuery={trimmedQuery}
            onClearSearch={() => setSearchQuery("")}
            onStartNewChat={() => setIsNewChatOpen(true)}
          />
        )}
        {activeList === "contacts" && (
          <ContactList
            contacts={filteredContacts}
            setActiveList={setActiveList}
            searchQuery={trimmedQuery}
            onClearSearch={() => setSearchQuery("")}
            onStartNewChat={() => setIsNewChatOpen(true)}
          />
        )}
        {activeList === "settings" && <SettingsPanel />}
      </div>

      <NewChatModal
        isOpen={isNewChatOpen}
        onOpenChange={setIsNewChatOpen}
        setActiveList={setActiveList}
      />
    </div>
  );
}

ListPanel.propTypes = {
  activeList: PropTypes.string.isRequired,
  setActiveList: PropTypes.func.isRequired,
  onMobileMenuToggle: PropTypes.func,
  activeChat: PropTypes.object,
};
