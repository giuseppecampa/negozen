export const REGEX_NUMBER = /^(\+?\d+([.,]\d+)?)$/

export const REGEX_INTEGER = /^(\+?\d+)$/

export const REGEX_PERCENTAGE = /^(100(?:[.,]0+)?|[1-9]?\d(?:[.,]\d+)?)$/

export const REGEX_PHONE = /\d{10}/

export const REGEX_EMAIL = /\S+@\S+\.\S+/

export const REGEX_USERNAME =
  /^[E,e,X][0-9]{4,}$|^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/

export const REGEX_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/

export const REGEX_TAXCODE =
  /^(?:[A-Z][AEIOU][AEIOUX]|[B-DF-HJ-NP-TV-Z]{2}[A-Z]){2}(?:[\dLMNP-V]{2}(?:[A-EHLMPR-T](?:[04LQ][1-9MNP-V]|[15MR][\dLMNP-V]|[26NS][0-8LMNP-U])|[DHPS][37PT][0L]|[ACELMRT][37PT][01LM]|[AC-EHLMPR-T][26NS][9V])|(?:[02468LNQSU][048LQU]|[13579MPRTV][26NS])B[26NS][9V])(?:[A-MZ][1-9MNP-V][\dLMNP-V]{2}|[A-M][0L](?:[1-9MNP-V][\dLMNP-V]|[0L][1-9MNP-V]))[A-Z]$/

export const REGEX_VATCODE = /^[0-9]{11}$/

export const REGEX_SLUG = /^[a-z0-9-]+$/

export const REGEX_PERSON_NAME = /^[\p{L}\s'\-]*$/u
