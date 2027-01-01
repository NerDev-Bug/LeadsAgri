import type { Editor } from '~/workbench/editor'

export const moduleEditsKey: InjectionKey<{ dirty: boolean, saving: boolean }> = Symbol('module edits')

// Confirm before invalidating the session. A route guard alone runs too late
// because Sanctum ends the session before navigating to the login screen.
export function useAdminSignOut(editor?: Pick<Editor, 'saving' | 'dirty' | 'savedInTab' | 'flushDraft'>) {
  const edits = inject(moduleEditsKey, null)
  const activity = useAdminActivity()
  const { logout } = useSanctumAuth()
  const { push, clear } = useAdminToast()
  const signingOut = ref(false)
  async function signOut() {
    if (signingOut.value) return
    if (editor?.saving || edits?.saving) {
      push('Wait for publishing to finish before signing out.', 'info')
      return
    }
    if (editor?.dirty && !window.confirm(editor.savedInTab
      ? 'Sign out with unpublished changes? Your draft is saved in this tab.'
      : 'Sign out without saving your changes?')) return
    if (edits?.dirty && !window.confirm('Sign out and discard unpublished changes to this module?')) return
    signingOut.value = true
    try {
      if (editor) await editor.flushDraft()
      await activity.flush()
      await logout()
      clear()
      push('Signed out successfully.')
    } catch {
      push('Could not sign out. Try again.', 'error')
    } finally {
      signingOut.value = false
    }
  }
  return { signOut, signingOut }
}
