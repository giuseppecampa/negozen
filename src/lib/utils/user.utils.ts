type UserDisplayNameInput = {
  businessName: null | string
  name: null | string
  surname: null | string
}

export function getUserDisplayName(user: UserDisplayNameInput) {
  const businessName = user.businessName?.trim()
  if (businessName) return businessName

  return [user.name, user.surname]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" ")
}
