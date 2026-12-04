require "rails_helper"

RSpec.describe Message, type: :model do
  let(:user) { create(:user) }
  let(:chat) { create(:chat) }

  it "requires a non-blank body" do
    message = described_class.new(user: user, chat: chat, body: "   ")
    expect(message).not_to be_valid
    expect(message.errors[:body]).to be_present
  end

  it "touches the parent chat when created" do
    chat.update_column(:updated_at, 2.days.ago)
    described_class.create!(user: user, chat: chat, body: "Hello")

    expect(chat.reload.updated_at).to be > 1.minute.ago
  end
end
