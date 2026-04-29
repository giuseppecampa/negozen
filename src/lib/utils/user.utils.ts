type User = {
  businessName: null | string
  name: null | string
  phoneNumber: null | string
  surname: null | string
}

export function getUserDisplayName(user: User) {
  const fullName = [user.name, user.surname].filter(Boolean).join(" ").trim()
  return [fullName, user.businessName].filter(Boolean).join(" - ").trim()
}
