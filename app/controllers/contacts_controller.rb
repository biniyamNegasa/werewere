class ContactsController < ApplicationController
  before_action :authenticate_user!

  def create
    contact_to_add = User.find(params[:contact_id])

    current_user.contacts.create!(contact: contact_to_add, status: :accepted)

    redirect_to chats_path, notice: "#{contact_to_add.username} has been added to your contacts."
  rescue ActiveRecord::RecordNotFound
    redirect_to chats_path, alert: "Could not find the user to add."
  rescue ActiveRecord::RecordInvalid => e
    redirect_to chats_path, alert: "Failed to add contact: #{e.record.errors.full_messages.to_sentence}"
  end

  def block
    target_user = User.find(params[:contact_id])
    ContactService.new.block_user(current_user, target_user)

    redirect_to chats_path, status: :see_other, notice: "#{target_user.username} has been blocked."
  rescue ActiveRecord::RecordNotFound
    redirect_to chats_path, alert: "Could not find the user to block."
  rescue ActiveRecord::RecordInvalid => e
    redirect_to chats_path, alert: "Failed to block user: #{e.record.errors.full_messages.to_sentence}"
  end

  def unblock
    target_user = User.find(params[:contact_id])
    ContactService.new.unblock_user(current_user, target_user)

    redirect_to chats_path, status: :see_other, notice: "#{target_user.username} has been unblocked."
  rescue ActiveRecord::RecordNotFound
    redirect_to chats_path, alert: "Could not find the user to unblock."
  end
end
