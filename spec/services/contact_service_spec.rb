require "rails_helper"

RSpec.describe ContactService do
  subject(:service) { described_class.new }

  let(:user_a) { create(:user) }
  let(:user_b) { create(:user) }

  describe "#block_user" do
    it "creates a blocked contact when no prior contact exists" do
      record = service.block_user(user_a, user_b)

      expect(record).to be_persisted
      expect(record).to be_blocked
    end

    it "transitions an accepted contact to blocked" do
      existing = create(:contact, user: user_a, contact: user_b, status: :accepted)
      service.block_user(user_a, user_b)

      expect(existing.reload).to be_blocked
    end
  end

  describe "#unblock_user" do
    it "does not destroy an accepted contact" do
      create(:contact, user: user_a, contact: user_b, status: :accepted)

      expect {
        service.unblock_user(user_a, user_b)
      }.not_to change(Contact, :count)
    end

    it "destroys a blocked contact by default" do
      create(:contact, user: user_a, contact: user_b, status: :blocked)

      expect {
        service.unblock_user(user_a, user_b)
      }.to change(Contact, :count).by(-1)
    end

    it "restores a blocked contact to accepted when restore_contact is true" do
      record = create(:contact, user: user_a, contact: user_b, status: :blocked)
      service.unblock_user(user_a, user_b, restore_contact: true)

      expect(record.reload).to be_accepted
    end
  end
end
