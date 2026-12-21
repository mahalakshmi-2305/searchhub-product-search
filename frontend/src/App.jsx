import { useEffect, useState } from 'react'
import axios from 'axios'
import { searchProducts } from './api/productsApi'

const CATEGORIES = [
  { value: '', label: 'All Categories' },
  { value: 'TOOLS', label: 'Tools' },
  { value: 'OFFICE', label: 'Office' },
  { value: 'ELECTRONICS', label: 'Electronics' },
]

const CATEGORY_BADGE = {
  TOOLS: 'text-bg-warning text-dark',
  OFFICE: 'text-bg-info text-dark',
  ELECTRONICS: 'text-bg-primary',
}

function formatPrice(priceCents) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(priceCents / 100)
}

export default function App() {
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [category, setCategory] = useState('')
  const [page, setPage] = useState(0)
  const size = 20

  const [data, setData] = useState({ items: [], total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query)
      setPage(0)
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const handleCategoryChange = (e) => {
    setCategory(e.target.value)
    setPage(0)
  }

  const handleReset = () => {
    setQuery('')
    setDebouncedQuery('')
    setCategory('')
    setPage(0)
  }

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    searchProducts({
      q: debouncedQuery,
      category,
      page,
      size,
      signal: controller.signal,
    })
      .then((json) => {
        setData(json)
        setLoading(false)
      })
      .catch((err) => {
        if (axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
          return
        }
        setError(err.message)
        setLoading(false)
      })

    return () => controller.abort()
  }, [debouncedQuery, category, page])

  const hasFilters = query.trim() !== '' || category !== ''

  return (
    <div className="min-vh-100 d-flex flex-column">
      <nav className="navbar navbar-dark bg-dark shadow-sm">
        <div className="container py-1">
          <span className="navbar-brand fw-semibold mb-0">SearchHub Catalog</span>
          <span className="badge rounded-pill text-bg-secondary">
            {loading ? 'Searching…' : `${data.total} result${data.total === 1 ? '' : 's'}`}
          </span>
        </div>
      </nav>

      <main className="container py-4 flex-grow-1">
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body p-3 p-md-4">
            <div className="row g-2 align-items-center">
              <div className="col-md-7">
                <label htmlFor="search-input" className="form-label small text-muted mb-1">
                  Prefix Search
                </label>
                <div className="input-group">
                  <input
                    id="search-input"
                    type="text"
                    className="form-control"
                    placeholder="Search by prefix (e.g. Alpha, A+B)..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    maxLength={80}
                  />
                  {query && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="col-md-3">
                <label htmlFor="category-select" className="form-label small text-muted mb-1">
                  Category
                </label>
                <select
                  id="category-select"
                  className="form-select"
                  value={category}
                  onChange={handleCategoryChange}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value || 'ALL'} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2 d-grid">
                <span className="form-label small text-muted mb-1 d-none d-md-block">&nbsp;</span>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  disabled={!hasFilters}
                  onClick={handleReset}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger shadow-sm" role="alert">
            {error}
          </div>
        )}

        {!error && loading && (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <div className="spinner-border text-primary mb-2" role="status">
                <span className="visually-hidden">Loading…</span>
              </div>
              <div className="text-muted small">Fetching matching products…</div>
            </div>
          </div>
        )}

        {!error && !loading && data.items.length === 0 && (
          <div className="card border-0 shadow-sm">
            <div className="card-body text-center py-5">
              <div className="fw-semibold mb-1">No matching products</div>
              <div className="text-muted small mb-3">
                Try another prefix or reset the category filter.
              </div>
              {hasFilters && (
                <button type="button" className="btn btn-sm btn-primary" onClick={handleReset}>
                  Reset filters
                </button>
              )}
            </div>
          </div>
        )}

        {!error && !loading && data.items.length > 0 && (
          <div className="card border-0 shadow-sm overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="ps-4" style={{ width: '140px' }}>ID</th>
                    <th>Name</th>
                    <th style={{ width: '160px' }}>Category</th>
                    <th className="text-end pe-4" style={{ width: '140px' }}>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="ps-4 font-monospace small text-muted">{item.id}</td>
                      <td className="fw-semibold">{item.name}</td>
                      <td>
                        <span className={`badge rounded-pill ${CATEGORY_BADGE[item.category] || 'text-bg-secondary'}`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="text-end pe-4 fw-medium">{formatPrice(item.priceCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2 px-4 py-3">
              <span className="text-muted small">
                Page {data.totalPages === 0 ? 0 : page + 1} of {data.totalPages}
              </span>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={page === 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={page + 1 >= data.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}