import { errorMessage, isConflict } from '~/utils/errors'

export function useAdminPublish(markPublished: () => void) {
  const { push } = useAdminToast()
  return async (request: () => Promise<unknown>, messages: { success: string, failure: string, conflict?: string }) => {
    try {
      await request()
      markPublished()
      push(messages.success)
    }
    catch (error) {
      push(messages.conflict && isConflict(error) ? messages.conflict : errorMessage(error, messages.failure), 'error')
    }
  }
}
