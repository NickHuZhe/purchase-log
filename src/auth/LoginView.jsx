import { useState } from 'react'
import { RoBanner, RoMiniBtn, RoSectionDot, WindowPanel } from '../ui'

export function LoginView({ onLogin }) {
  const [account, setAccount] = useState('')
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
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center bg-stone-50 p-4">
      <div className="mx-auto w-full max-w-sm">
        <WindowPanel title="食見生活">
          <form onSubmit={handleSubmit} className="space-y-3 text-xs text-[#1f2b40]">
            <RoBanner>請輸入員工編號與密碼登入系統。</RoBanner>

            <div className="space-y-1.5">
              <RoSectionDot title="員工帳號" />
              <input
                type="text"
                autoComplete="username"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="請輸入員工編號"
                className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs font-medium tabular-nums text-[#1f2b40] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] focus:border-[#46639c] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <RoSectionDot title="登入密碼" />
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="請輸入密碼"
                className="h-9 w-full rounded-[2px] border border-[#7083a6] bg-white px-2.5 text-xs text-[#1f2b40] shadow-[inset_0_1px_2px_rgba(31,43,64,0.06)] focus:border-[#46639c] focus:outline-none"
              />
            </div>

            {error ? (
              <p role="alert" className="rounded-[2px] bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
                {error}
              </p>
            ) : null}

            <div className="flex items-center justify-between gap-2 border-t border-[#c5d1e6] pt-2.5">
              <span className="text-[11px] text-stone-500">帳號開通或重設密碼請洽店長</span>
              <RoMiniBtn
                type="submit"
                disabled={loading}
                className="border-[#4a6ba3] font-semibold"
              >
                {loading ? '登入中…' : '登入'}
              </RoMiniBtn>
            </div>
          </form>
        </WindowPanel>
      </div>
    </main>
  )
}
