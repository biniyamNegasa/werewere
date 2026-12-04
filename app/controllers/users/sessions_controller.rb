# frozen_string_literal: true

class Users::SessionsController < Devise::SessionsController
  skip_before_action :authenticate_user!, only: [ :new, :create ]

  rate_limit to: 10, within: 1.minute, only: :create

  # GET /resource/sign_in
  def new
    render inertia: "Auth/Login", props: {
      alert: flash[:alert],
      notice: flash[:notice]
    }
  end

  # POST /resource/sign_in
  def create
    self.resource = warden.authenticate(auth_options)

    if resource
      set_flash_message!(:notice, :signed_in)
      sign_in(resource_name, resource)
      respond_with resource, location: after_sign_in_path_for(resource)
    else
      flash[:alert] = "Invalid email or password"
      redirect_to new_user_session_path
    end
  end

  # DELETE /resource/sign_out
  def destroy
    session.delete(:pending_profile_update)
    session.delete(:reauthenticated_at)
    session.delete(:reauthenticated_user_id)

    signed_out = sign_out_and_redirect(resource_name)
    set_flash_message!(:notice, :signed_out) if signed_out
  end

  protected

  def auth_options
    { scope: resource_name, recall: "#{controller_path}#new" }
  end

  def after_sign_in_path_for(resource)
    pending = session[:pending_profile_update]
    if pending.is_a?(Hash) && pending["user_id"] == resource.id
      session[:reauthenticated_at] = Time.current.iso8601
      session[:reauthenticated_user_id] = resource.id

      edit_user_registration_path
    else
      # Clear any stale pending update belonging to a different user
      session.delete(:pending_profile_update)
      authenticated_root_path
    end
  end

  def after_sign_out_path_for(resource_or_scope)
    root_path
  end
end
