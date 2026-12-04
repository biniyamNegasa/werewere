import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import axios from "axios";
import { Link } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { chats_path, users_search_path } from "@/routes";

export default function NewChatModal({ isOpen, onOpenChange, setActiveList }) {
  const [query, setQuery] = useState("");
  // Explicit discriminated union:
  // { status: "idle" } | { status: "loading" } | { status: "success", results } | { status: "empty", query } | { status: "error", message }
  const [searchState, setSearchState] = useState({ status: "idle" });

  // Reset search when the modal closes
  useEffect(() => {
    if (!isOpen) {
      setQuery("");
      setSearchState({ status: "idle" });
    }
  }, [isOpen]);

  // Debounced search effect with request cancellation
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === "") {
      setSearchState({ status: "idle" });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setSearchState({ status: "loading" });
      axios
        .get(users_search_path({ query: trimmed }), {
          signal: controller.signal,
        })
        .then((response) => {
          const users = response.data || [];
          if (users.length === 0) {
            setSearchState({ status: "empty", query: trimmed });
          } else {
            setSearchState({ status: "success", results: users });
          }
        })
        .catch((error) => {
          if (axios.isCancel(error)) return;
          setSearchState({
            status: "error",
            message:
              "Unable to search users. Check your connection and try again.",
          });
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const getInitials = (user) =>
    (user.username || user.email || "??").substring(0, 2).toUpperCase();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Start a new chat</DialogTitle>
          <DialogDescription>
            Search by username or exact email address to start a conversation.
          </DialogDescription>
        </DialogHeader>
        <div className="py-2">
          <Input
            type="search"
            enterKeyHint="search"
            aria-label="Search users by username or email"
            placeholder="Search by username…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <div className="mt-4 space-y-1.5 max-h-64 overflow-y-auto overscroll-contain">
            <div role="status" aria-live="polite">
              {searchState.status === "loading" && (
                <p className="text-muted-foreground text-sm p-2">Searching…</p>
              )}
              {searchState.status === "error" && (
                <p role="alert" className="text-destructive text-sm p-2">
                  {searchState.message}
                </p>
              )}
              {searchState.status === "empty" && (
                <p className="text-muted-foreground text-sm p-2">
                  No users found matching “{searchState.query}”.
                </p>
              )}
            </div>
            {searchState.status === "success" &&
              searchState.results.map((user) => (
                <Link
                  key={user.id}
                  href={chats_path()}
                  method="post"
                  data={{ user_id: user.id }}
                  as="button"
                  preserveScroll
                  onSuccess={() => {
                    setActiveList?.("chats");
                    onOpenChange(false);
                  }}
                  className="flex items-center justify-between w-full p-2.5 rounded-lg hover:bg-accent cursor-pointer text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar className="border border-brand-border shrink-0">
                      <AvatarFallback className="bg-brand-subtle text-brand-text font-medium">
                        {getInitials(user)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-medium text-foreground truncate">
                      {user.username}
                    </p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

NewChatModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  setActiveList: PropTypes.func,
};
