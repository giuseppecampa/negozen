export type Pokemon = {
  base: {
    Attack: number
    Defense: number
    HP: number
    "Sp. Attack": number
    "Sp. Defense": number
    Speed: number
  }
  id: number
  name: {
    chinese: string
    english: string
    french: string
    japanese: string
  }
  type: string[]
}

export type PokemonsResponse = {
  data: Pokemon[]
  nextPageIndex: number | undefined
}
