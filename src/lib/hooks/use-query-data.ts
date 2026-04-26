import { useQuery } from "@tanstack/react-query"

import getQueryClient from "@/clients/query.client"

export default function useQueryData<T>(queryKey: unknown[]) {
  const { data, isPending } = useQuery<T>({ enabled: false, queryKey })

  const isDataCached = !!getQueryClient().getQueryData(queryKey)
  const isDataFetching = isPending && !isDataCached

  return { data, isDataFetching }
}
