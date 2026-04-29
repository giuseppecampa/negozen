type UserDisplayNameInput = {
  businessName: null | string
  name: null | string
  surname: null | string
}

export function getUserDisplayName(user: UserDisplayNameInput) {
  return [user.name, user.surname, user.businessName]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" ")
}
