import PropTypes from "prop-types";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageCircle, Users, Settings, LogOut, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { Link } from "@inertiajs/react";
import { destroy_user_session_path } from "@/routes";
import { useChatStore } from "@/stores/chatStore";

const NAV_ITEMS = [
  { id: "chats", label: "Chats", icon: MessageCircle },
  { id: "contacts", label: "Contacts", icon: Users },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function AppNavigationRail({
  activeList,
  onSelect,
  currentUser,
  onCloseMobileMenu,
}) {
  const disconnect = useChatStore((state) => state.disconnect);

  const getInitials = (user) => {
    if (user.username) {
      return user.username.substring(0, 2).toUpperCase();
    }
    return (user.email || "??").substring(0, 2).toUpperCase();
  };

  return (
    <nav
      aria-label="Application navigation"
      className="h-full w-16 md:w-20 flex flex-col items-center py-4 bg-brand text-brand-foreground shadow-lg"
    >
      {/* Mobile close button - only visible on mobile */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onCloseMobileMenu}
        aria-label="Close navigation menu"
        className="md:hidden mb-4 text-brand-foreground hover:bg-white/20 hover:text-brand-foreground"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </Button>

      {/* Logo */}
      <div className="mb-6">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
          <MessageCircle
            className="w-6 h-6 text-brand-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 flex flex-col space-y-3">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeList === id;
          return (
            <Button
              key={id}
              type="button"
              variant={isActive ? "secondary" : "ghost"}
              size="icon"
              onClick={() => {
                onSelect(id);
                onCloseMobileMenu?.();
              }}
              aria-label={label}
              aria-current={isActive ? "page" : undefined}
              title={label}
              className={`w-12 h-12 rounded-xl transition-colors ${
                isActive
                  ? "bg-white text-brand hover:bg-white/95 hover:text-brand shadow-md"
                  : "text-brand-foreground hover:bg-white/20 hover:text-brand-foreground"
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
            </Button>
          );
        })}
      </div>

      {/* Bottom Section */}
      <div className="flex flex-col items-center space-y-3">
        {/* User Avatar */}
        <Avatar
          className="w-10 h-10 border-2 border-white/30"
          title={currentUser.username || currentUser.email}
        >
          <AvatarFallback className="bg-white/20 text-brand-foreground text-sm font-medium">
            {getInitials(currentUser)}
          </AvatarFallback>
        </Avatar>

        {/* Theme Toggle */}
        <ThemeToggle className="text-brand-foreground hover:bg-white/20 hover:text-brand-foreground" />

        {/* Logout Button */}
        <Link
          href={destroy_user_session_path()}
          method="delete"
          as="button"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-brand-foreground hover:bg-white/20 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
          aria-label="Sign out"
          title="Sign out"
          onSuccess={() => {
            disconnect();
          }}
        >
          <LogOut className="w-5 h-5" aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}

AppNavigationRail.propTypes = {
  activeList: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
  currentUser: PropTypes.object.isRequired,
  onCloseMobileMenu: PropTypes.func,
};
