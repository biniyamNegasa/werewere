# frozen_string_literal: true

class Users::RegistrationsController < Devise::RegistrationsController
  before_action :configure_sign_up_params, only: [ :create ]
  before_action :configure_account_update_params, only: [ :update ]

  skip_before_action :authenticate_user!, only: [ :new, :create ]

  # GET /resource/sign_up
  def new
    render inertia: "Auth/Register", props: {
      errors: (flash[:error] || {})
    }
  end

  # POST /resource
  def create
    build_resource(sign_up_params)

    if resource.save
      sign_up(resource_name, resource)

      set_flash_message :notice, :signed_up

      respond_with resource, location: after_sign_up_path_for(resource)
    else
      formatted_errors = resource.errors.to_hash(true).transform_values(&:to_sentence)
      flash[:error] = formatted_errors

      redirect_to new_user_registration_path
    end
  end

  # GET /resource/edit
  def edit
    pending_params = consume_pending_profile_update_for(resource)
    if pending_params.present?
      resource.assign_attributes(pending_params)
      resource.valid?
    end

    render inertia: "User/Edit", props: {
      user: resource.as_json(only: [ :username, :email ]),
      errors: (flash[:error] || {}),
      notice: flash[:notice]
    }
  end

  # PUT /resource
  def update
    unless recently_reauthenticated?
      # Never stash passwords in the session cookie; the user re-enters them
      # after re-authenticating. Bind the stashed params to the user's ID so
      # a different user signing in on this browser cannot inherit them.
      session[:pending_profile_update] = {
        "user_id" => current_user.id,
        "params" => account_update_params.except(:password, :password_confirmation).to_h
      }

      sign_out(current_user)

      redirect_to new_user_session_path, alert: "For your security, please sign in again to make changes"
      return
    end

    # Session round-trips stringify keys; normalize so both sources behave alike.
    stashed = consume_pending_profile_update_for(current_user)
    update_params = (stashed.presence || account_update_params.to_h).with_indifferent_access

    self.resource = resource_class.to_adapter.get!(send(:"current_#{resource_name}").to_key)
    prev_unconfirmed_email = resource.unconfirmed_email if resource.respond_to?(:unconfirmed_email)

    if update_params[:password].blank?
      update_params.delete(:password)
      update_params.delete(:password_confirmation)
    end

    resource_updated = resource.update(update_params)

    yield resource if block_given?

    if resource_updated
      set_flash_message_for_update(resource, prev_unconfirmed_email)
      bypass_sign_in resource, scope: resource_name if sign_in_after_change_password?

      set_flash_message :notice, :updated

      respond_with resource, location: after_update_path_for(resource)
    else
      clean_up_passwords resource
      set_minimum_password_length

      flash[:error] = resource.errors.to_hash(true).transform_values(&:to_sentence)
      redirect_to edit_user_registration_path
    end
  end

  # DELETE /resource
  def destroy
    resource.destroy
    Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name)
    set_flash_message! :notice, :destroyed

    yield resource if block_given?

    respond_with_navigational(resource) { redirect_to after_sign_out_path_for(resource_name) }
  end

  protected

  def consume_pending_profile_update_for(user)
    pending = session.delete(:pending_profile_update)
    return nil unless pending.is_a?(Hash) && pending["user_id"] == user.id

    pending["params"]
  end

  # The session serializer round-trips Time as an ISO 8601 string, so parse
  # rather than compare the raw value, and verify the re-auth belongs to current_user.
  def recently_reauthenticated?
    return false unless session[:reauthenticated_user_id] == current_user&.id

    reauthenticated_at = Time.zone.parse(session[:reauthenticated_at].to_s)
    reauthenticated_at.present? && reauthenticated_at > 3.minutes.ago
  rescue ArgumentError
    false
  end

  def configure_sign_up_params
    devise_parameter_sanitizer.permit(:sign_up, keys: [ :username, :email, :password, :password_confirmation ])
  end

  def configure_account_update_params
    devise_parameter_sanitizer.permit(:account_update, keys: [ :username, :email, :password, :password_confirmation ])
  end

  def after_update_path_for(resource)
    edit_user_registration_path
  end
end
