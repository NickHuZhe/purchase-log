import { useState } from 'react'
import { RoBanner, RoBottomBar, RoMiniBtn, WindowPanel } from '../ui'

const SAVED_ACC_KEY = 'purchase_log_saved_account'

export function LoginView({ onLogin }) {
  const [account, setAccount] = useState(() => localStorage.getItem(SAVED_ACC_KEY) || '')
  const [keepAccount, setKeepAccount] = useState(() => localStorage.getItem(SAVED_ACC_KEY) !== null)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const cleanAccount = account.trim()
    if (!cleanAccount || !password) {
      setError('請輸入帳號與密碼')
      return
    }
    setError('')
    setLoading(true)
    try {
      const result = await onLogin({ account: cleanAccount, password })
      if (result && !result.ok) {
        setError(result.message || '帳號或密碼錯誤')
      } else if (keepAccount) {
        localStorage.setItem(SAVED_ACC_KEY, cleanAccount)
      } else {
        localStorage.removeItem(SAVED_ACC_KEY)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center bg-stone-50 p-4">
      <div className="mx-auto w-full max-w-sm">
        <WindowPanel title="食見生活">
          <form onSubmit={handleSubmit} className="space-y-2.5 text-xs text-[#1f2b40]">
            <RoBanner>請輸入員工編號與密碼登入系統。</RoBanner>

            <div className="flex items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#1f2b40]">
                <span className="h-2.5 w-2.5 rounded-full border border-[#a8383b] bg-gradient-to-br from-[#ff9e9e] to-[#d94848]" aria-hidden="true" />
                <span>員工帳號</span>
              </span>
              <input
                type="text"
                autoComplete="username"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="員工編號"
                className="h-8 min-w-0 flex-1 rounded-[2px] border border-[#7083a6] bg-white px-2 text-xs font-medium tabular-nums text-[#1f2b40] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] focus:border-[#46639c] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  const next = !keepAccount
                  setKeepAccount(next)
                  if (!next) localStorage.removeItem(SAVED_ACC_KEY)
                }}
                className="inline-flex shrink-0 items-center gap-1 py-1 text-xs font-medium text-[#1f2b40] select-none"
              >
                <span className="flex h-3.5 w-3.5 items-center justify-center rounded-[2px] border border-[#5d687a] bg-white shadow-[inset_0_1px_1px_rgba(0,0,0,0.12)]">
                  {keepAccount ? (
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6.2L4.8 9.2L10.2 2.8" stroke="#181c24" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : null}
                </span>
                <span>記住帳號</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-[#1f2b40]">
                <span className="h-2.5 w-2.5 rounded-full border border-[#a8383b] bg-gradient-to-br from-[#ff9e9e] to-[#d94848]" aria-hidden="true" />
                <span>登入密碼</span>
              </span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入密碼"
                className="h-8 min-w-0 flex-1 rounded-[2px] border border-[#7083a6] bg-white px-2 text-xs text-[#1f2b40] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] focus:border-[#46639c] focus:outline-none"
              />
              <div aria-hidden="true" className="invisible inline-flex shrink-0 items-center gap-1 py-1 text-xs font-medium select-none">
                <span className="h-3.5 w-3.5" />
                <span>記住帳號</span>
              </div>
            </div>

            {error ? (
              <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                {error}
              </p>
            ) : null}

            <RoBottomBar>
              <span className="text-[11px] text-stone-500">帳號開通或重設密碼請洽店長</span>
              <RoMiniBtn
                type="submit"
                disabled={loading}
                className="border-[#4a6ba3] font-semibold"
              >
                {loading ? '登入中…' : '登入'}
              </RoMiniBtn>
            </RoBottomBar>
          </form>
        </WindowPanel>
      </div>
    </main>
  )
}
