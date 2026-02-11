import AsyncStorage from '@react-native-async-storage/async-storage'

const TOKEN_KEY = 'nakgo_jwt'
const BASE_URL = 'http://localhost:8080/api'

let cachedToken: string | null = null

const api = {
  async getToken(): Promise<string | null> {
    if (cachedToken) return cachedToken
    cachedToken = await AsyncStorage.getItem(TOKEN_KEY)
    return cachedToken
  },

  async setToken(token: string): Promise<void> {
    cachedToken = token
    await AsyncStorage.setItem(TOKEN_KEY, token)
  },

  async clearToken(): Promise<void> {
    cachedToken = null
    await AsyncStorage.removeItem(TOKEN_KEY)
  },

  async request(method: string, path: string, body?: any): Promise<any> {
    const token = await this.getToken()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`)
    }

    const text = await res.text()
    return text ? JSON.parse(text) : null
  },

  get(path: string) {
    return this.request('GET', path)
  },

  post(path: string, body?: any) {
    return this.request('POST', path, body)
  },

  put(path: string, body?: any) {
    return this.request('PUT', path, body)
  },

  delete(path: string) {
    return this.request('DELETE', path)
  },
}

export default api
