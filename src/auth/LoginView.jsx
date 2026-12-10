import { useState } from 'react'
import { Button, WindowPanel } from '../ui'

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
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1">
              <span className="text-sm font-medium text-stone-700">帳號</span>
              <input
                type="text"
                autoComplete="username"
                value={account}
                onChange={(e) => setAccount(e.target.value)}
                placeholder="請輸入員工編號"
                className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-sm font-medium text-stone-700">密碼</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="min-h-11 w-full rounded-[2px] border border-[#6f82a3] bg-[#f8faff] px-3 text-base text-[#1f2b40]"
              />
            </label>

            {error ? (
              <p role="alert" className="rounded-[2px] bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? '登入中…' : '登入'}
            </Button>

            <p className="text-center text-xs text-stone-500">
              帳號開通或重設密碼請洽店長
            </p>
          </form>
        </WindowPanel>
      </div>
    </main>
  )
}
