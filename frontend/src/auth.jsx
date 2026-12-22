// auth.jsx = login state (feature na)
// token save, current user, logout

import { createContext, useContext, useEffect, useState } from 'react'
import { getMe, loginAccount, registerAccount } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    // page reload e token thakle user abar load
    const token = localStorage.getItem('devbook_token')
    if (!token) {
      setReady(true)
      return
    }
    getMe()
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('devbook_token')
        setUser(null)
      })
      .finally(() => setReady(true))
  }, [])

  async function login(email, password) {
    // API theke token + user. token save, porer request e pathay
    const data = await loginAccount(email, password)
    localStorage.setItem('devbook_token', data.token)
    setUser(data.user)
    return data.user
  }

  async function register(body) {
    // signup er por o login er moto token save
    const data = await registerAccount(body)
    localStorage.setItem('devbook_token', data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    // token muche dile abar login lagbe
    localStorage.removeItem('devbook_token')
    setUser(null)
  }

  async function refresh() {
    // profile edit er por current user abar load
    const me = await getMe()
    setUser(me)
    return me
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
