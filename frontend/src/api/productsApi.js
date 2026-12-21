import axios from 'axios'

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export async function searchProducts({ q = '', category = '', page = 0, size = 20, signal }) {
  try {
    const response = await apiClient.get('/products/search', {
      params: { q, category, page, size },
      signal,
    })
    return response.data
  } catch (err) {
    if (axios.isCancel(err) || err.code === 'ERR_CANCELED') {
      throw err
    }
    const message =
      err.response?.data?.error ||
      err.message ||
      `Request failed (${err.response?.status ?? 'network error'})`
    throw new Error(message)
  }
}