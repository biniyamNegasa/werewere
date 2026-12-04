import { useEffect, useMemo, useReducer } from "react";
import { Head } from "@inertiajs/react";
import PropTypes from "prop-types";
import AppNavigationRail from "@/components/AppNavigationRail";
import ListPanel from "@/components/ListPanel";
import ChatWindow from "@/components/ChatWindow";
import { useChatStore } from "@/stores/chatStore";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, X } from "lucide-react";
import { usePresence } from "@/hooks/usePresence";

const initialWorkspaceState = {
  activeList: "chats", // "chats" | "contacts" | "settings"
  isMobileMenuOpen: false,
  notification: { status: "hidden" }, // { status: "hidden" } | { status: "visible", variant: "success" | "error", message: string }
};

function workspaceReducer(state, action) {
  switch (action.type) {
    case "SELECT_LIST":
      return {
        ...state,
        activeList: action.list,
        isMobileMenuOpen: false,
      };
    case "OPEN_MOBILE_MENU":
      return { ...state, isMobileMenuOpen: true };
    case "CLOSE_MOBILE_MENU":
      return { ...state, isMobileMenuOpen: false };
    case "SHOW_NOTIFICATION":
      return {
        ...state,
        notification: {
          status: "visible",
          variant: action.variant,
          message: action.message,
        },
      };
    case "DISMISS_NOTIFICATION":
      return {
        ...state,
        notification: { status: "hidden" },
      };
    default:
      return state;
  }
}

export default function ChatsIndex(props) {
  const syncProps = useChatStore((state) => state.syncProps);
  const chats = useChatStore((state) => state.chats);
  const activeChatId = useChatStore((state) => state.activeChatId);
  const setActiveChat = useChatStore((state) => state.setActiveChat);
  const currentUser = useChatStore((state) => state.currentUser);
  const setPresence = useChatStore((state) => state.setPresence);

  const allUserPresence = usePresence();

  useEffect(() => {
    setPresence(allUserPresence);
  }, [allUserPresence, setPresence]);

  const activeChat = useMemo(
    () => chats.find((chat) => chat.id === activeChatId),
    [chats, activeChatId],
  );

  const [workspace, dispatch] = useReducer(
    workspaceReducer,
    initialWorkspaceState,
  );
  const { activeList, isMobileMenuOpen, notification } = workspace;

  useEffect(() => {
    syncProps(props);
  }, [props, syncProps]);

  useEffect(() => {
    const flashMessage = props.flash?.notice || props.flash?.alert;
    const variant = props.flash?.notice ? "success" : "error";

    if (flashMessage) {
      dispatch({ type: "SHOW_NOTIFICATION", variant, message: flashMessage });

      // Keep error alerts visible until dismissed (WCAG 2.2.2); auto-dismiss success notices after 5s
      if (variant === "success") {
        const timer = setTimeout(() => {
          dispatch({ type: "DISMISS_NOTIFICATION" });
        }, 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [props.flash]);

  // Close mobile navigation drawer on Escape
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        dispatch({ type: "CLOSE_MOBILE_MENU" });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleSelectList = (list) => {
    dispatch({ type: "SELECT_LIST", list });
  };

  const handleBackToList = () => {
    setActiveChat(null);
  };

  const totalUnread = useMemo(
    () => chats.reduce((sum, chat) => sum + (chat.unread_count || 0), 0),
    [chats],
  );

  if (!currentUser) {
    return null;
  }

  return (
    <>
      <Head
        title={
          totalUnread > 0
            ? `(${totalUnread}) WereWere — Chats`
            : "WereWere — Chats"
        }
      />
      <main className="h-dvh bg-background text-foreground flex flex-col overflow-hidden">
        {notification.status === "visible" && (
          <div className="px-4 py-3 border-b border-border">
            <Alert
              variant={
                notification.variant === "error" ? "destructive" : "default"
              }
              role={notification.variant === "error" ? "alert" : "status"}
              className={`flex items-center justify-between gap-3 ${
                notification.variant === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
                  : ""
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {notification.variant === "success" ? (
                  <CheckCircle
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <AlertDescription>{notification.message}</AlertDescription>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => dispatch({ type: "DISMISS_NOTIFICATION" })}
                aria-label="Dismiss notification"
                className="h-7 w-7 shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Alert>
          </div>
        )}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div
            className={`${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} h-full md:translate-x-0 fixed md:relative z-50 transition-transform duration-300 ease-out motion-reduce:transition-none`}
          >
            <AppNavigationRail
              activeList={activeList}
              onSelect={handleSelectList}
              currentUser={currentUser}
              onCloseMobileMenu={() => dispatch({ type: "CLOSE_MOBILE_MENU" })}
            />
          </div>

          {isMobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => dispatch({ type: "CLOSE_MOBILE_MENU" })}
              aria-hidden="true"
            />
          )}

          <div className="flex-1 flex min-w-0 h-full relative">
            <div
              className={`${activeChat ? "hidden md:flex" : "flex"} w-full md:w-2/5 md:max-w-sm lg:max-w-md min-w-0 h-full border-e border-border bg-card`}
            >
              <ListPanel
                activeList={activeList}
                setActiveList={handleSelectList}
                onMobileMenuToggle={() =>
                  dispatch({ type: "OPEN_MOBILE_MENU" })
                }
                activeChat={activeChat}
              />
            </div>

            <div
              className={`${!activeChat ? "hidden md:flex" : "flex"} flex-1 min-w-0 h-full`}
            >
              <ChatWindow activeChat={activeChat} onBack={handleBackToList} />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

ChatsIndex.propTypes = {
  chats: PropTypes.array,
  contacts: PropTypes.array,
  auth: PropTypes.object.isRequired,
  flash: PropTypes.object,
  preselectedChat: PropTypes.object,
};
