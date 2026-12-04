require "rails_helper"

RSpec.describe "Contacts", type: :request do
  let(:user_a) { create(:user) }
  let(:user_b) { create(:user) }

  before { sign_in user_a }

  describe "POST /contacts" do
    it "adds a user to contacts" do
      expect {
        post contacts_path, params: { contact_id: user_b.id }
      }.to change { user_a.contacts.accepted.count }.by(1)

      expect(response).to redirect_to(chats_path)
    end
  end

  describe "POST /contacts/block" do
    it "blocks the target user" do
      post block_contacts_path, params: { contact_id: user_b.id }

      expect(response).to redirect_to(chats_path)
      expect(user_a.contacts.blocked.exists?(contact_id: user_b.id)).to be(true)
    end
  end

  describe "DELETE /contacts/unblock" do
    it "unblocks a blocked user" do
      create(:contact, user: user_a, contact: user_b, status: :blocked)

      delete unblock_contacts_path, params: { contact_id: user_b.id }

      expect(response).to redirect_to(chats_path)
      expect(user_a.contacts.blocked.exists?(contact_id: user_b.id)).to be(false)
    end
  end
end
