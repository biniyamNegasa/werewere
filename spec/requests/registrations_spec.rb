require "rails_helper"

RSpec.describe "Registrations re-authentication", type: :request do
  let(:user_a) { create(:user, username: "alice_orig", password: "password123", password_confirmation: "password123") }
  let(:user_b) { create(:user, username: "bob_orig", password: "password123", password_confirmation: "password123") }

  it "does not leak stashed profile update params to a different user signing in" do
    sign_in user_a
    patch user_registration_path, params: { user: { username: "alice_new", email: user_a.email } }
    expect(response).to redirect_to(new_user_session_path)

    # A different user signs in on the same browser session
    post user_session_path, params: { user: { login: user_b.email, password: "password123" } }
    expect(response).to redirect_to(authenticated_root_path)

    # Opening edit profile for user_b must NOT have user_a's stashed username
    get edit_user_registration_path
    expect(inertia.props[:user]["username"]).to eq("bob_orig")
  end
end
