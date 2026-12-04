class ChatsController < ApplicationController
  MESSAGES_PAGE_SIZE = 50

  before_action :authenticate_user!

  def index
    chats = current_user.chats
              .includes(:users, participants: :user, messages: :user)
              .order(updated_at: :desc)

    accepted_contact_ids = current_user.contacts.accepted.pluck(:contact_id)
    blocked_user_ids = current_user.contacts.blocked.pluck(:contact_id)

    contacts = User.where(id: accepted_contact_ids)
                   .order(last_seen_at: :desc)
                   .as_json(only: [ :id, :username, :status, :last_seen_at ])

    blocked_users = User.where(id: blocked_user_ids)
                        .order(:username)
                        .as_json(only: [ :id, :username ])

    enriched_chats = chats.map { |chat| serialize_chat(chat) }

    preselected_chat_id = flash[:active_chat_id]
    preselected_chat = preselected_chat_id.present? ? enriched_chats.find { |c| c["id"] == preselected_chat_id.to_i } : nil

    render inertia: "Chats/Index", props: {
      chats: -> { enriched_chats },
      contacts: -> { contacts },
      blockedUsers: -> { blocked_users },
      preselectedChat: -> { preselected_chat }
    }
  end

  def create
    other_user = User.find(params[:user_id])
    chat = ChatService.new.find_or_create_direct_chat(current_user, other_user)

    if chat
      serialized_chat_for_other_user = serialize_chat(chat, for_user: other_user)
      ChatListChannel.broadcast_to(other_user, {
        type: "new_chat",
        chat: serialized_chat_for_other_user
      })

      redirect_to chats_path, status: :see_other, flash: { active_chat_id: chat.id }
    else
      redirect_to chats_path, alert: "Could not start a chat with this user."
    end
  rescue ActiveRecord::RecordNotFound
    redirect_to chats_path, alert: "Could not find the user to chat with."
  end

  # GET /chats/:id/messages?before_id=123
  def messages
    chat = current_user.chats.find(params[:id])
    scope = chat.messages.includes(:user).reorder(id: :desc)
    scope = scope.where("id < ?", params[:before_id].to_i) if params[:before_id].present?

    batch = scope.limit(MESSAGES_PAGE_SIZE + 1).to_a
    has_more = batch.size > MESSAGES_PAGE_SIZE
    page_messages = batch.first(MESSAGES_PAGE_SIZE).reverse

    render json: {
      messages: page_messages.as_json(include: { user: { only: [ :id, :username ] } }),
      has_more_messages: has_more
    }
  rescue ActiveRecord::RecordNotFound
    head :not_found
  end

  private

  def serialize_chat(chat, for_user: current_user)
    return nil unless chat

    participant = chat.participants.find { |p| p.user_id == for_user.id }
    all_messages = chat.messages.to_a
    has_more_messages = all_messages.size > MESSAGES_PAGE_SIZE
    recent_messages = all_messages.last(MESSAGES_PAGE_SIZE)

    chat.as_json(
      only: [ :id, :name, :chat_type, :created_at, :updated_at ],
      include: {
        users: {
          only: [ :id, :username, :status, :last_seen_at ]
        }
      }
    ).merge(
      messages: recent_messages.as_json(
        include: { user: { only: [ :id, :username ] } }
      ),
      has_more_messages: has_more_messages,
      unread_count: unread_count_for(participant, all_messages),
      last_message: all_messages.last&.as_json(
        include: { user: { only: [ :id, :username ] } }
      )
    )
  end

  # Counts from the already-loaded messages instead of issuing a COUNT query
  # per chat.
  def unread_count_for(participant, messages)
    return 0 unless participant

    messages.count do |m|
      m.user_id != participant.user_id &&
        (participant.last_read_at.nil? || m.created_at > participant.last_read_at)
    end
  end
end
