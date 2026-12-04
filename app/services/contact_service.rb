class ContactService
  # Transitions: none/accepted -> blocked
  def block_user(user, contact)
    contact_record = user.contacts.find_or_initialize_by(contact: contact)
    return contact_record if contact_record.persisted? && contact_record.blocked?

    contact_record.status = :blocked
    contact_record.save!
    contact_record
  end

  # Transitions: blocked -> accepted (when restore_contact: true) or blocked -> none.
  # Guarded so calling unblock_user on an accepted contact is a safe no-op.
  def unblock_user(user, contact, restore_contact: false)
    contact_record = user.contacts.find_by(contact: contact)
    return nil unless contact_record&.blocked?

    if restore_contact
      contact_record.update!(status: :accepted)
      contact_record
    else
      contact_record.destroy
    end
  end
end
