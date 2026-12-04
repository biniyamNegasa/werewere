# frozen_string_literal: true

class Users::PasswordsController < Devise::PasswordsController
  skip_before_action :authenticate_user!

  rate_limit to: 5, within: 1.minute, only: :create

  # GET /users/password/new
  def new
    render inertia: "Auth/ForgotPassword", props: {
      errors: (flash[:error] || {}),
      notice: flash[:notice],
      alert: flash[:alert]
    }
  end

  # POST /users/password
  def create
    self.resource = resource_class.send_reset_password_instructions(resource_params)
    yield resource if block_given?

    if successfully_sent?(resource)
      redirect_to new_user_session_path, notice: "If that email exists in our system, you will receive password reset instructions shortly."
    else
      flash[:error] = resource.errors.to_hash(true).transform_values(&:to_sentence)
      redirect_to new_user_password_path
    end
  end

  # GET /users/password/edit?reset_password_token=abcdef
  def edit
    render inertia: "Auth/ResetPassword", props: {
      resetPasswordToken: params[:reset_password_token].to_s,
      errors: (flash[:error] || {}),
      alert: flash[:alert]
    }
  end

  # PUT /users/password
  def update
    self.resource = resource_class.reset_password_by_token(resource_params)
    yield resource if block_given?

    if resource.errors.empty?
      resource.unlock_access! if unlockable?(resource)
      if resource_class.sign_in_after_reset_password
        flash_message = resource.active_for_authentication? ? :updated : :updated_not_active
        set_flash_message!(:notice, flash_message)
        resource.after_database_authentication
        sign_in(resource_name, resource)
      else
        set_flash_message!(:notice, :updated_not_active)
      end
      redirect_to after_resetting_password_path_for(resource)
    else
      set_minimum_password_length
      flash[:error] = resource.errors.to_hash(true).transform_values(&:to_sentence)
      redirect_to edit_user_password_path(reset_password_token: resource_params[:reset_password_token])
    end
  end

  protected

  def after_resetting_password_path_for(_resource)
    authenticated_root_path
  end
end
