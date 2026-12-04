import { create } from "zustand";
import axios from "axios";
import { createConsumer } from "@rails/actioncable";
import {
  update_last_read_participants_path,
  messages_chat_path,
} from "@/routes";

const getCable = () => {
  if (!window.cable) {
    window.cable = createConsumer();
  }
  return window.cable;
};

const typingTimers = new Map();
let lastTypingSentAt = 0;

export const useChatStore = create((set, get) => ({
  // --- STATE ---
  chats: [],
  contacts: [],
  blockedUsers: [],
  currentUser: null,
  activeChatId: null,
  subscribedChatId: null,
  chatSubscriptionStatus: "disconnected", // "disconnected" | "connecting" | "connected"
  loadingOlderChatId: null,
  typingUsers: {}, // { [chatId]: { [userId]: username } }
  messageError: null,
  cable: getCable(),
  chatListSubscription: null,
  chatSubscription: null,
  csrfToken: null,
  presence: {},

  // --- ACTIONS ---
  syncProps: (props) => {
    const {
      chats,
      contacts,
      blockedUsers,
      auth,
      preselectedChat,
      flash,
      csrf,
    } = props;
    const nextActiveChatId = preselectedChat
      ? preselectedChat.id
      : flash?.active_chat_id || get().activeChatId;

    set({
      chats: chats || [],
      contacts: contacts || [],
      blockedUsers: blockedUsers || [],
      currentUser: auth.user,
      csrfToken: csrf?.token || get().csrfToken,
      activeChatId: nextActiveChatId,
    });

    if (!get().chatListSubscription) {
      get().subscribeToChatList();
    }

    // Keep ChatChannel subscription strictly synchronized with activeChatId
    const { subscribedChatId } = get();
    if (nextActiveChatId && subscribedChatId !== nextActiveChatId) {
      get().subscribeToChat(nextActiveChatId);
      get().markChatRead(nextActiveChatId);
    } else if (!nextActiveChatId && subscribedChatId !== null) {
      get().unsubscribeFromChat();
    }
  },

  subscribeToChatList: () => {
    const cable = get().cable;
    const subscription = cable.subscriptions.create(
      { channel: "ChatListChannel" },
      {
        received: (data) => {
          if (data.type === "new_chat") {
            get().addNewChat(data.chat);
          } else if (data.type === "chat_list_update") {
            get().handleChatUpdate(data);
          }
        },
      },
    );
    set({ chatListSubscription: subscription });
  },

  unsubscribeFromChat: () => {
    get().chatSubscription?.unsubscribe();
    set({
      chatSubscription: null,
      subscribedChatId: null,
      chatSubscriptionStatus: "disconnected",
      messageError: null,
    });
  },

  subscribeToChat: (chatId) => {
    get().chatSubscription?.unsubscribe();
    set({
      subscribedChatId: chatId,
      chatSubscriptionStatus: "connecting",
      messageError: null,
    });

    const subscription = get().cable.subscriptions.create(
      { channel: "ChatChannel", id: chatId },
      {
        connected: () => {
          if (get().subscribedChatId === chatId) {
            set({ chatSubscriptionStatus: "connected" });
          }
        },
        disconnected: () => {
          if (get().subscribedChatId === chatId) {
            set({ chatSubscriptionStatus: "disconnected" });
          }
        },
        rejected: () => {
          if (get().subscribedChatId === chatId) {
            set({
              chatSubscriptionStatus: "disconnected",
              messageError: "Unable to connect to this conversation.",
            });
          }
        },
        received: (data) => {
          if (data.type === "new_message") {
            get().handleIncomingMessage(chatId, data.message);
          } else if (data.type === "messages_read") {
            get().handleMessagesRead(chatId, data);
          } else if (data.type === "typing") {
            get().handleTypingEvent(chatId, data);
          } else if (data.type === "message_error") {
            // Roll back any optimistic pending messages in this chat
            set((state) => ({
              chats: state.chats.map((c) =>
                c.id === chatId
                  ? {
                      ...c,
                      messages: (c.messages || []).filter((m) => !m.pending),
                    }
                  : c,
              ),
              messageError:
                data.message || "Unable to send message. Please try again.",
            }));
          }
        },
      },
    );
    set({ chatSubscription: subscription });
  },

  handleTypingEvent: (chatId, { user_id, username }) => {
    const currentUser = get().currentUser;
    if (!user_id || user_id === currentUser?.id) return;

    const timerKey = `${chatId}:${user_id}`;
    if (typingTimers.has(timerKey)) {
      clearTimeout(typingTimers.get(timerKey));
    }

    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [chatId]: {
          ...(state.typingUsers[chatId] || {}),
          [user_id]: username || "Someone",
        },
      },
    }));

    const timer = setTimeout(() => {
      typingTimers.delete(timerKey);
      set((state) => {
        const chatTyping = { ...(state.typingUsers[chatId] || {}) };
        delete chatTyping[user_id];
        return {
          typingUsers: {
            ...state.typingUsers,
            [chatId]: chatTyping,
          },
        };
      });
    }, 3000);

    typingTimers.set(timerKey, timer);
  },

  addNewChat: (newChat) => {
    set((state) => {
      if (state.chats.some((chat) => chat.id === newChat.id)) return {};
      return { chats: [newChat, ...state.chats] };
    });
  },

  handleIncomingMessage: (chatId, message) => {
    if (!message || !message.id) return;

    // Clear typing indicator for the sender as soon as their message arrives
    const timerKey = `${chatId}:${message.user_id}`;
    if (typingTimers.has(timerKey)) {
      clearTimeout(typingTimers.get(timerKey));
      typingTimers.delete(timerKey);
    }

    set((state) => {
      const targetChat = state.chats.find((c) => c.id === chatId);
      if (!targetChat) return {};
      if (targetChat.messages.some((msg) => msg.id === message.id)) return {};

      // Reconcile optimistic pending message if it matches sender + body
      let reconciled = false;
      const cleanedMessages = targetChat.messages.filter((msg) => {
        if (
          !reconciled &&
          msg.pending &&
          msg.user_id === message.user_id &&
          msg.body === message.body
        ) {
          reconciled = true;
          return false;
        }
        return true;
      });

      const updatedChat = {
        ...targetChat,
        last_message: message,
        messages: [...cleanedMessages, message],
      };

      const chatTyping = { ...(state.typingUsers[chatId] || {}) };
      delete chatTyping[message.user_id];

      return {
        chats: state.chats.map((c) => (c.id === chatId ? updatedChat : c)),
        typingUsers: { ...state.typingUsers, [chatId]: chatTyping },
        messageError: null,
      };
    });

    // Viewing the chat means the message is read the moment it arrives.
    const { activeChatId, currentUser } = get();
    if (activeChatId === chatId && message.user_id !== currentUser?.id) {
      get().markChatRead(chatId);
    }
  },

  handleMessagesRead: (chatId, { reader_id, read_at }) => {
    set((state) => {
      const targetChat = state.chats.find((c) => c.id === chatId);
      if (!targetChat) return {};

      const messages = targetChat.messages.map((msg) =>
        msg.user_id !== reader_id && !msg.read_at ? { ...msg, read_at } : msg,
      );
      const last_message =
        targetChat.last_message &&
        targetChat.last_message.user_id !== reader_id &&
        !targetChat.last_message.read_at
          ? { ...targetChat.last_message, read_at }
          : targetChat.last_message;

      return {
        chats: state.chats.map((c) =>
          c.id === chatId ? { ...c, messages, last_message } : c,
        ),
      };
    });
  },

  handleChatUpdate: (data) => {
    const newMessage = data.last_message;
    if (!newMessage || !newMessage.id) return;

    set((state) => {
      const targetChat = state.chats.find((c) => c.id === data.chat_id);
      if (!targetChat) return {};

      const messageExists = targetChat.messages.some(
        (msg) => msg.id === newMessage.id,
      );

      let reconciled = false;
      const baseMessages = messageExists
        ? targetChat.messages
        : targetChat.messages.filter((msg) => {
            if (
              !reconciled &&
              msg.pending &&
              msg.user_id === newMessage.user_id &&
              msg.body === newMessage.body
            ) {
              reconciled = true;
              return false;
            }
            return true;
          });

      const newUnreadCount =
        get().activeChatId === data.chat_id ? 0 : data.unread_count;

      const updatedChat = {
        ...targetChat,
        last_message: newMessage,
        unread_count: newUnreadCount,
        messages: messageExists
          ? targetChat.messages
          : [...baseMessages, newMessage],
      };

      const reorderedChats = [
        updatedChat,
        ...state.chats.filter((c) => c.id !== data.chat_id),
      ];

      return { chats: reorderedChats };
    });
  },

  loadOlderMessages: async (chatId) => {
    const { chats, loadingOlderChatId } = get();
    if (loadingOlderChatId === chatId) return;

    const targetChat = chats.find((c) => c.id === chatId);
    if (!targetChat || !targetChat.has_more_messages) return;

    const persistedMessages = (targetChat.messages || []).filter(
      (m) => !m.pending,
    );
    const oldestId = persistedMessages[0]?.id;
    if (!oldestId) return;

    set({ loadingOlderChatId: chatId });
    try {
      const response = await axios.get(
        messages_chat_path(chatId, { before_id: oldestId }),
      );
      const { messages: olderMessages, has_more_messages } = response.data;

      set((state) => ({
        chats: state.chats.map((c) => {
          if (c.id !== chatId) return c;
          const existingIds = new Set(c.messages.map((m) => m.id));
          const uniqueOlder = (olderMessages || []).filter(
            (m) => !existingIds.has(m.id),
          );
          return {
            ...c,
            messages: [...uniqueOlder, ...c.messages],
            has_more_messages: Boolean(has_more_messages),
          };
        }),
      }));
    } catch (error) {
      console.error("Failed to load older messages:", error);
    } finally {
      set({ loadingOlderChatId: null });
    }
  },

  markChatRead: (chatId) => {
    const token = get().csrfToken;
    axios
      .patch(
        update_last_read_participants_path(),
        { chat_id: chatId },
        { headers: token ? { "X-CSRF-Token": token } : {} },
      )
      .catch((error) => console.error("Failed to mark chat as read:", error));
  },

  setActiveChat: (chatId) => {
    set({ activeChatId: chatId, messageError: null });

    if (chatId) {
      set((state) => ({
        chats: state.chats.map((c) =>
          c.id === chatId ? { ...c, unread_count: 0 } : c,
        ),
      }));

      get().subscribeToChat(chatId);
      get().markChatRead(chatId);
    } else {
      get().unsubscribeFromChat();
    }
  },

  setPresence: (presence) => {
    set({ presence });
  },

  clearMessageError: () => {
    set({ messageError: null });
  },

  sendTyping: () => {
    const now = Date.now();
    if (now - lastTypingSentAt < 2000) return;

    const { chatSubscription, chatSubscriptionStatus } = get();
    if (chatSubscription && chatSubscriptionStatus === "connected") {
      lastTypingSentAt = now;
      chatSubscription.perform("typing");
    }
  },

  speak: (messageBody) => {
    const trimmed = messageBody.trim();
    if (!trimmed) return false;

    const {
      chatSubscription,
      chatSubscriptionStatus,
      activeChatId,
      currentUser,
    } = get();

    if (!chatSubscription || chatSubscriptionStatus === "disconnected") {
      set({
        messageError:
          "Connection lost. Check your connection and try sending again.",
      });
      return false;
    }

    // Optimistically render the message immediately; reconciled on broadcast
    const optimisticMessage = {
      id: `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      body: trimmed,
      user_id: currentUser.id,
      user: { id: currentUser.id, username: currentUser.username },
      created_at: new Date().toISOString(),
      read_at: null,
      pending: true,
    };

    set((state) => ({
      messageError: null,
      chats: state.chats.map((c) =>
        c.id === activeChatId
          ? { ...c, messages: [...(c.messages || []), optimisticMessage] }
          : c,
      ),
    }));

    chatSubscription.perform("speak", { message: trimmed });
    return true;
  },

  disconnect: () => {
    typingTimers.forEach((timer) => clearTimeout(timer));
    typingTimers.clear();
    get().chatSubscription?.unsubscribe();
    get().chatListSubscription?.unsubscribe();
    get().cable?.disconnect();
    set({
      chats: [],
      contacts: [],
      blockedUsers: [],
      currentUser: null,
      activeChatId: null,
      subscribedChatId: null,
      chatSubscription: null,
      chatListSubscription: null,
      chatSubscriptionStatus: "disconnected",
      loadingOlderChatId: null,
      typingUsers: {},
      messageError: null,
      presence: {},
    });
  },
}));
