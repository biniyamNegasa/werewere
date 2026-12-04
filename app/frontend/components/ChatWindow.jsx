import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useChatStore } from "@/stores/chatStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  Send,
  MoreVertical,
  UserPlus,
  Check,
  CheckCheck,
  Clock,
  MessageCircle,
  AlertCircle,
  Ban,
  ShieldCheck,
} from "lucide-react";
import {
  format,
  formatDistanceToNowStrict,
  isSameDay,
  isToday,
  isYesterday,
} from "date-fns";
import {
  contacts_path,
  block_contacts_path,
  unblock_contacts_path,
} from "@/routes";
import { useForm, router } from "@inertiajs/react";

const MessageStatus = ({ message, currentUser }) => {
  if (message.user_id !== currentUser.id) {
    return null;
  }

  if (message.pending) {
    return (
      <span aria-label="Sending" title="Sending">
        <Clock
          className="w-3.5 h-3.5 text-brand-foreground/75"
          aria-hidden="true"
        />
      </span>
    );
  }

  if (message.read_at) {
    return (
      <span aria-label="Read" title="Read">
        <CheckCheck
          className="w-3.5 h-3.5 text-brand-foreground/90"
          aria-hidden="true"
        />
      </span>
    );
  }
  return (
    <span aria-label="Sent" title="Sent">
      <Check
        className="w-3.5 h-3.5 text-brand-foreground/80"
        aria-hidden="true"
      />
    </span>
  );
};

function formatDateDivider(date) {
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMM d, yyyy");
}

export default function ChatWindow({ activeChat, onBack }) {
  const currentUser = useChatStore((state) => state.currentUser);
  const speak = useChatStore((state) => state.speak);
  const sendTyping = useChatStore((state) => state.sendTyping);
  const contacts = useChatStore((state) => state.contacts);
  const blockedUsers = useChatStore((state) => state.blockedUsers);
  const presence = useChatStore((state) => state.presence);
  const typingUsers = useChatStore((state) => state.typingUsers);
  const messageError = useChatStore((state) => state.messageError);
  const clearMessageError = useChatStore((state) => state.clearMessageError);
  const loadOlderMessages = useChatStore((state) => state.loadOlderMessages);
  const loadingOlderChatId = useChatStore((state) => state.loadingOlderChatId);

  const [newMessageBody, setNewMessageBody] = useState("");
  const [isBlockDialogOpen, setIsBlockDialogOpen] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const messagesEndRef = useRef(null);
  const lastDraftRef = useRef("");
  const prevLastMessageIdRef = useRef(null);

  const { post, processing: isAddingContact } = useForm();

  useEffect(() => {
    if (messageError && lastDraftRef.current && !newMessageBody) {
      setNewMessageBody(lastDraftRef.current);
      lastDraftRef.current = "";
    }
  }, [messageError, newMessageBody]);

  // Auto-scroll only when switching chats or when a new latest message arrives
  // (not when prepending older paginated history).
  const messages = activeChat?.messages || [];
  const lastMessageId = messages[messages.length - 1]?.id ?? null;

  useEffect(() => {
    if (lastMessageId === prevLastMessageIdRef.current && activeChat?.id) {
      return;
    }
    prevLastMessageIdRef.current = lastMessageId;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [activeChat?.id, lastMessageId]);

  if (!activeChat || !currentUser) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-br from-background to-brand-subtle/50 p-6">
        <div className="text-center flex flex-col justify-center items-center max-w-sm">
          <div className="w-20 h-20 bg-brand-subtle rounded-full flex items-center justify-center mb-5">
            <MessageCircle
              className="w-10 h-10 text-brand-text"
              aria-hidden="true"
            />
          </div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Welcome to WereWere
          </h2>
          <p className="text-sm text-muted-foreground">
            Select a conversation from the sidebar or start a new chat to begin
            messaging.
          </p>
        </div>
      </div>
    );
  }

  const otherUser = activeChat.users.find((user) => user.id !== currentUser.id);
  const chatName =
    activeChat.chat_type === "direct_chat"
      ? otherUser?.username || otherUser?.email || "Direct chat"
      : activeChat.name;

  const isDirectChat = activeChat.chat_type === "direct_chat";
  const isContact = contacts.some((contact) => contact.id === otherUser?.id);
  const isBlockedByMe = blockedUsers.some((u) => u.id === otherUser?.id);
  const currentOtherUserPresence = presence[otherUser?.id] || otherUser;
  const activeTypers = Object.values(typingUsers[activeChat.id] || {});
  const isLoadingOlder = loadingOlderChatId === activeChat.id;

  const handleAddContact = () => {
    if (!otherUser || isAddingContact) return;
    post(contacts_path({ contact_id: otherUser.id }));
  };

  const handleBlockUser = () => {
    if (!otherUser || isBlocking) return;
    setIsBlocking(true);
    router.post(
      block_contacts_path(),
      { contact_id: otherUser.id },
      {
        preserveScroll: true,
        onFinish: () => {
          setIsBlocking(false);
          setIsBlockDialogOpen(false);
        },
      },
    );
  };

  const handleUnblockUser = () => {
    if (!otherUser || isBlocking) return;
    setIsBlocking(true);
    router.delete(unblock_contacts_path({ contact_id: otherUser.id }), {
      preserveScroll: true,
      onFinish: () => setIsBlocking(false),
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isBlockedByMe) return;
    if (newMessageBody.trim()) {
      const draft = newMessageBody;
      if (speak(draft)) {
        lastDraftRef.current = draft;
        setNewMessageBody("");
      }
    }
  };

  const getInitials = (user) => {
    if (user?.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return user?.email?.substring(0, 2).toUpperCase() || "??";
  };

  const displayStatus = () => {
    if (activeTypers.length > 0) {
      return (
        <span className="text-brand-text font-medium text-xs" role="status">
          {isDirectChat ? "typing…" : `${activeTypers.join(", ")} typing…`}
        </span>
      );
    }
    if (!otherUser) return null;
    if (currentOtherUserPresence?.status === "online") {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium text-xs">
          <span
            className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400"
            aria-hidden="true"
          />
          Online
        </span>
      );
    } else if (currentOtherUserPresence?.last_seen_at) {
      const lastSeen = new Date(currentOtherUserPresence.last_seen_at);
      const distance = formatDistanceToNowStrict(lastSeen, { addSuffix: true });
      return (
        <span className="text-muted-foreground text-xs">
          Last seen {distance}
        </span>
      );
    }
    return null;
  };

  return (
    <div className="h-full w-full flex flex-col bg-background min-w-0">
      {/* Header */}
      <header className="px-4 py-3 border-b border-border bg-card flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Button
            type="button"
            onClick={onBack}
            variant="ghost"
            size="icon"
            aria-label="Back to conversations"
            className="md:hidden shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </Button>
          <Avatar className="w-10 h-10 shrink-0 border border-brand-border">
            <AvatarFallback className="bg-brand-subtle text-brand-text font-medium">
              {getInitials(otherUser)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="font-semibold text-foreground truncate">
              {chatName}
            </h2>
            {displayStatus()}
          </div>
        </div>

        {isDirectChat && otherUser && (
          <div className="flex items-center shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Conversation options"
                >
                  <MoreVertical className="w-5 h-5" aria-hidden="true" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isContact && !isBlockedByMe && (
                  <>
                    <DropdownMenuItem
                      onSelect={handleAddContact}
                      disabled={isAddingContact}
                      className="cursor-pointer"
                    >
                      <UserPlus className="me-2 h-4 w-4" aria-hidden="true" />
                      <span>
                        {isAddingContact ? "Adding…" : "Add to contacts"}
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}
                {isBlockedByMe ? (
                  <DropdownMenuItem
                    onSelect={handleUnblockUser}
                    disabled={isBlocking}
                    className="cursor-pointer"
                  >
                    <ShieldCheck className="me-2 h-4 w-4" aria-hidden="true" />
                    <span>{isBlocking ? "Unblocking…" : "Unblock user"}</span>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => setIsBlockDialogOpen(true)}
                    className="cursor-pointer"
                  >
                    <Ban className="me-2 h-4 w-4" aria-hidden="true" />
                    <span>Block user</span>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </header>

      {/* Messages */}
      <div
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 space-y-3"
        role="log"
        aria-live="polite"
        aria-label={`Messages with ${chatName}`}
      >
        {activeChat.has_more_messages && (
          <div className="flex justify-center pb-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isLoadingOlder}
              onClick={() => loadOlderMessages(activeChat.id)}
            >
              {isLoadingOlder ? "Loading older messages…" : "Load older messages"}
            </Button>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <p className="text-sm text-muted-foreground">
              No messages yet. Say hello to start the conversation.
            </p>
          </div>
        ) : (
          messages.map((message, index) => {
            const isOwn = message.user_id === currentUser.id;
            const messageDate = new Date(message.created_at);
            const prevMessage = index > 0 ? messages[index - 1] : null;
            const showDateDivider =
              !prevMessage ||
              !isSameDay(messageDate, new Date(prevMessage.created_at));

            return (
              <div key={message.id} className="space-y-3">
                {showDateDivider && (
                  <div className="flex items-center justify-center my-2">
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
                      {formatDateDivider(messageDate)}
                    </span>
                  </div>
                )}
                <div
                  className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex items-end gap-2 max-w-[78%] sm:max-w-[70%] ${
                      isOwn ? "flex-row-reverse" : ""
                    }`}
                  >
                    {!isOwn && (
                      <Avatar className="w-8 h-8 shrink-0">
                        <AvatarFallback className="bg-brand-subtle text-brand-text text-xs">
                          {getInitials(message.user)}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`px-3.5 py-2 rounded-2xl min-w-0 ${
                        isOwn
                          ? "bg-brand text-brand-foreground rounded-ee-md"
                          : "bg-card border border-border text-card-foreground rounded-es-md"
                      } ${message.pending ? "opacity-80" : ""}`}
                    >
                      <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                        {message.body}
                      </p>
                      <div
                        className={`flex items-center justify-end mt-1 gap-1 ${
                          isOwn
                            ? "text-brand-foreground/85"
                            : "text-muted-foreground"
                        }`}
                      >
                        <time
                          dateTime={message.created_at}
                          className="text-[11px] tabular-nums"
                        >
                          {format(messageDate, "HH:mm")}
                        </time>
                        {isOwn && (
                          <MessageStatus
                            message={message}
                            currentUser={currentUser}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <footer className="p-3 sm:p-4 border-t border-border bg-card shrink-0">
        {isBlockedByMe ? (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              You blocked <strong className="text-foreground">{chatName}</strong>
              . Unblock them to send messages.
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isBlocking}
              onClick={handleUnblockUser}
            >
              {isBlocking ? "Unblocking…" : "Unblock"}
            </Button>
          </div>
        ) : (
          <>
            {messageError && (
              <p
                role="alert"
                className="text-destructive text-xs flex items-center gap-1.5 mb-2"
              >
                <AlertCircle
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                {messageError}
              </p>
            )}
            <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
              <Input
                type="text"
                value={newMessageBody}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewMessageBody(val);
                  if (messageError) clearMessageError();
                  if (val.trim()) sendTyping();
                }}
                placeholder="Write a message…"
                aria-label="Message"
                aria-invalid={Boolean(messageError)}
                enterKeyHint="send"
                className="flex-1 bg-background"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                className="bg-brand hover:bg-brand-hover text-brand-foreground shrink-0"
                disabled={!newMessageBody.trim()}
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </Button>
            </form>
          </>
        )}
      </footer>

      {/* Block confirmation dialog */}
      <AlertDialog open={isBlockDialogOpen} onOpenChange={setIsBlockDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {chatName}?</AlertDialogTitle>
            <AlertDialogDescription>
              Neither of you will be able to send messages in this conversation
              until you unblock {chatName}. You can unblock them anytime from
              this menu or Settings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBlockUser}
              disabled={isBlocking}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isBlocking ? "Blocking…" : "Block user"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

ChatWindow.propTypes = {
  activeChat: PropTypes.object,
  onBack: PropTypes.func.isRequired,
};
