import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Login from '../admin/Login.jsx'
import Layout from '../admin/Layout.jsx'
import '../admin/admin.css'
import '../admin/login.css'

export default function Admin() {
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [recovery, setRecovery] = useState(false)

  useEffect(() => {
    document.title = 'Admin · Saad Zubair'
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true)
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  if (session === undefined) {
    return (
      <div className="ad-login">
        <div className="ad-loading">
          <span />
          Loading…
        </div>
      </div>
    )
  }

  if (recovery) return <Login mode="reset" onDone={() => setRecovery(false)} />
  if (!session) return <Login />
  return <Layout session={session} />
}
