require "rails_helper"

RSpec.describe Participant, type: :model do
  let(:user_a) { create(:user) }
  let(:user_b) { create(:user) }
  let(:chat) { create(:chat) }
  let(:participant_a) { create(:participant, user: user_a, chat: chat, last_read_at: nil) }

  before do
    create(:participant, user: user_b, chat: chat)
  end

  describe "#unread_messages_count" do
    it "counts only other users' messages created after last_read_at" do
      create(:message, chat: chat, user: user_b, body: "old", created_at: 10.minutes.ago)
      create(:message, chat: chat, user: user_a, body: "mine", created_at: 5.minutes.ago)
      participant_a.update!(last_read_at: 4.minutes.ago)
      create(:message, chat: chat, user: user_b, body: "new 1", created_at: 2.minutes.ago)
      create(:message, chat: chat, user: user_b, body: "new 2", created_at: 1.minute.ago)

      expect(participant_a.unread_messages_count).to eq(2)
    end
  end
end
