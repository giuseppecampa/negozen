export type LayoutProps = React.PropsWithChildren<{
  params?: Promise<Record<string, string | string[]>>
}>

export type PageProps = React.PropsWithChildren<{
  params: Promise<never>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}>
