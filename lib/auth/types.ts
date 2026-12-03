export type AuthErrorCode =
  | 'credentials'
  | 'unconfirmed'
  | 'connection'
  | 'google'
  | 'auth'
  | 'unknown'

export type AuthFieldErrors = {
  email?: string
  password?: string
  fullName?: string
  confirmPassword?: string
}

export type AuthState = {
  error?: string
  errorCode?: AuthErrorCode
  fieldErrors?: AuthFieldErrors
  message?: string
}
