require "rails_helper"

RSpec.describe "Passwords", type: :request do
  let(:user) { create(:user) }

  describe "GET /users/password/new" do
    it "renders the ForgotPassword Inertia component" do
      get new_user_password_path

      expect(response).to be_successful
      expect_inertia.to render_component("Auth/ForgotPassword")
    end
  end

  describe "POST /users/password" do
    it "sends reset instructions and redirects to sign in" do
      post user_password_path, params: { user: { email: user.email } }

      expect(response).to redirect_to(new_user_session_path)
      expect(flash[:notice]).to be_present
    end
  end

  describe "GET /users/password/edit" do
    it "renders the ResetPassword Inertia component with token prop" do
      get edit_user_password_path(reset_password_token: "sample-token")

      expect(response).to be_successful
      expect_inertia.to render_component("Auth/ResetPassword")
      expect(inertia.props[:resetPasswordToken]).to eq("sample-token")
    end
  end
end
