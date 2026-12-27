type RequestFailure = { status?: number, data?: { message?: string } }

export function errorMessage(error: unknown, fallback: string) {
  return (error as RequestFailure)?.data?.message || fallback
}

export function isConflict(error: unknown) {
  return (error as RequestFailure)?.status === 409
}
