import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { User, Trash2, Monitor, Sun, Moon, Ban } from "lucide-react";
import {
  edit_user_registration_path,
  user_registration_path,
  unblock_contacts_path,
} from "@/routes";
import { router, Link } from "@inertiajs/react";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import { useChatStore } from "@/stores/chatStore";

const APPEARANCE_OPTIONS = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

export default function SettingsPanel() {
  const { theme, setTheme } = useTheme();
  const blockedUsers = useChatStore((state) => state.blockedUsers);

  const handleUnblock = (userId) => {
    router.delete(unblock_contacts_path({ contact_id: userId }), {
      preserveScroll: true,
    });
  };

  const handleDeleteAccount = () => {
    router.delete(user_registration_path(), {
      onSuccess: () => {
        toast.success("Account deleted.");
      },
      onError: (errors) => {
        const errorMessages = Object.values(errors).join(", ");
        toast.error(
          errorMessages
            ? `Unable to delete account: ${errorMessages}`
            : "Unable to delete account. Check your connection and try again.",
        );
      },
    });
  };

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <Card className="border-brand-border/80">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-brand-text" aria-hidden="true" />
            <CardTitle as="h2" className="text-lg font-semibold">
              Account settings
            </CardTitle>
          </div>
          <p className="text-sm text-muted-foreground pt-1">
            Manage your profile, appearance, and account data.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Edit Profile Section */}
          <div>
            <h3 className="text-base font-medium">Edit profile</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-3">
              Update your username, email address, or password.
            </p>
            <Link
              href={edit_user_registration_path()}
              className={buttonVariants({
                variant: "outline",
                className: "w-full sm:w-auto justify-start",
              })}
            >
              Edit profile
            </Link>
          </div>

          <Separator />

          {/* Appearance Section */}
          <div>
            <h3 className="text-base font-medium">Appearance</h3>
            <p className="text-sm text-muted-foreground mt-1 mb-3">
              Choose how WereWere looks on this device.
            </p>
            <div
              role="radiogroup"
              aria-label="Color theme"
              className="grid grid-cols-3 gap-2"
            >
              {APPEARANCE_OPTIONS.map(({ value, label, icon: Icon }) => {
                const isSelected = theme === value;
                return (
                  <Button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    onClick={() => setTheme(value)}
                    className={
                      isSelected
                        ? "bg-brand hover:bg-brand-hover text-brand-foreground"
                        : ""
                    }
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>

          {blockedUsers.length > 0 && (
            <>
              <Separator />
              <div>
                <h3 className="text-base font-medium flex items-center gap-2">
                  <Ban className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                  Blocked users
                </h3>
                <p className="text-sm text-muted-foreground mt-1 mb-3">
                  Blocked users cannot message you in direct conversations.
                </p>
                <ul className="space-y-2">
                  {blockedUsers.map((user) => (
                    <li
                      key={user.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-border"
                    >
                      <span className="text-sm font-medium truncate">
                        {user.username}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleUnblock(user.id)}
                      >
                        Unblock
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          <Separator />

          {/* Delete Account Section (Danger Zone) */}
          <div className="p-4 rounded-lg border border-destructive/40 bg-destructive/5">
            <h3 className="text-base font-medium text-destructive flex items-center gap-2">
              <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              Delete account
            </h3>
            <p className="text-sm text-muted-foreground mt-1 mb-4">
              Permanently delete your account and associated data. Your name in
              past conversations will be shown as “deleted account”. This action
              cannot be undone.
            </p>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full sm:w-auto">
                  Delete account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes your account and removes your data
                    from our servers. Your name in existing conversations will
                    be anonymized to “deleted account”. This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
