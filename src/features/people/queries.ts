import "server-only"
import { faker } from "@faker-js/faker"
import { ColumnFiltersState, SortingState } from "@tanstack/react-table"

import { sleep } from "@/utils/basic.utils"

import { Person } from "./types"

function range(len: number) {
  const arr: number[] = []
  for (let i = 0; i < len; i++) {
    arr.push(i)
  }
  return arr
}

function newPerson(): Person {
  return {
    age: faker.number.int(40),
    createdAt: faker.date.anytime(),
    firstName: faker.person.firstName(),
    id: faker.string.uuid(),
    lastName: faker.person.lastName(),
    progress: faker.number.int(100),
    status: faker.helpers.shuffle(["relationship", "complicated", "single"])[0],
    visits: faker.number.int(1000),
  }
}

function makeData(...lens: number[]) {
  function makeDataLevel(depth = 0) {
    const len = lens[depth]
    return range(len).map(newPerson)
  }
  return makeDataLevel()
}

function filterPerson(filters: ColumnFiltersState, search: string) {
  return (person: Person) => {
    const appliedFilters = filters.filter(({ value }) => (value as string[]).length > 0)
    if (search) {
      return (
        person.firstName.toLowerCase().includes(search.toLowerCase()) ||
        person.lastName.toLowerCase().includes(search.toLowerCase())
      )
    }
    return (
      appliedFilters.length === 0 ||
      appliedFilters.some(({ id, value }) => {
        const filterId = id as keyof Person
        const filterValue = value as string[]
        return filterValue.includes(person[filterId].toString())
      })
    )
  }
}

function comparePeople(sortingState: SortingState) {
  return (personA: Person, personB: Person) => {
    const sortKey = sortingState[0].id as keyof Person
    const valA = personA[sortKey]
    const valB = personB[sortKey]
    if (typeof valA === "number" && typeof valB === "number") {
      return sortingState[0].desc ? valB - valA : valA - valB
    }
    if (typeof valA === "string" && typeof valB === "string") {
      return sortingState[0].desc ? valB.localeCompare(valA) : valA.localeCompare(valB)
    }
    if (valA instanceof Date && valB instanceof Date) {
      return sortingState[0].desc
        ? valB.getTime() - valA.getTime()
        : valA.getTime() - valB.getTime()
    }
    return 0
  }
}

const people = makeData(1_000)

export async function queryPeople({
  filters,
  pageIndex,
  pageSize,
  search,
  sorting,
}: {
  filters: ColumnFiltersState
  pageIndex: number
  pageSize: number
  search: string
  sorting: SortingState
}) {
  "use cache"

  console.log("queryPeople", pageIndex, pageSize, sorting, filters, search)

  if (search === "500") {
    throw new Error("Errore temporaneo")
  }

  const filtered = people.filter(filterPerson(filters, search))
  if (sorting.length > 0) {
    filtered.sort(comparePeople(sorting))
  }

  const sliced = filtered.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize)
  const totalPages = Math.ceil(filtered.length / pageSize)

  await sleep(1000)

  return { rows: sliced, totalPages }
}

export async function queryPeopleFiltersOptions() {
  "use cache"

  console.log("queryPeopleFiltersOptions")

  await sleep(1000)

  return Object.fromEntries(
    Object.keys(people[0]).map((key) => [
      key,
      Array.from(new Set(people.map((row) => String(row[key as keyof Person])))).map((value) => ({
        label: value,
        value,
      })),
    ])
  )
}
