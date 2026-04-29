type UserDisplayNameInput = {
  businessName: null | string
  name: null | string
  surname: null | string
}

export function getUserDisplayName(user: UserDisplayNameInput) {
  const fullName = [user.name, user.surname].filter(Boolean).join(" ").trim()
  return [fullName, user.businessName].filter(Boolean).join(" - ").trim()
}
