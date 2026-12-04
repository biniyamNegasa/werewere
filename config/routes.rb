Rails.application.routes.draw do
  devise_for :users, controllers: {
    sessions: "users/sessions",
    registrations: "users/registrations",
    omniauth_callbacks: "users/omniauth_callbacks",
    passwords: "users/passwords"
  }

  authenticated :user do
    root to: redirect("/chats"), as: :authenticated_root
  end

  root to: "home#index"

  resources :chats, only: [ :index, :create ] do
    get :messages, on: :member
  end

  resources :participants, only: [] do
    patch :update_last_read, on: :collection
  end

  resources :contacts, only: [ :create ] do
    collection do
      post :block
      delete :unblock
    end
  end

  get "users/search", to: "users#search"
  get "users/validate_username", to: "users#validate_username"

  get "/chats/:id", to: redirect("/chats", status: 302), as: :chat

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  get "up" => "rails/health#show", as: :rails_health_check
end
