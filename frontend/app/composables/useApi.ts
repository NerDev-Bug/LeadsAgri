export function useApi() {
  const config = useRuntimeConfig()
  const client = useSanctumClient()

  return {
    apiBase: config.public.apiBase,
    api: client,
  }
}
