import React, { useMemo, useState } from 'react'
import BookCard from '../components/book/BookCard'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import Pagination from '../components/common/Pagination'
import SearchBar from '../components/common/SearchBar'
import { genres } from '../data/genres'
import { useBooks } from '../hooks/useBooks'
import { useDebouncedValue } from '../hooks/useDebouncedValue'

const ExploreBooks = () => {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query.trim(), 350)
  const [genre, setGenre] = useState('All')
  const [page, setPage] = useState(1)
  const bookQuery = useMemo(
    () => ({
      q: debouncedQuery,
      genre,
      page,
      includeExternal: true,
      externalLimit: 6,
      limit: 6,
      sortBy: 'createdAt',
      sortOrder: 'desc',
    }),
    [debouncedQuery, genre, page],
  )
  const { books, pagination, isLoading, error } = useBooks(bookQuery)
  const isSearchSettling = query.trim() !== debouncedQuery

  const handleQueryChange = (value) => {
    setPage(1)
    setQuery(value)
  }

  const handleSearch = (event) => {
    event.preventDefault()
    setPage(1)
  }

  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="row g-4">
          <aside className="col-12 col-lg-3">
            <div className="filter-panel bg-white border rounded-3 p-4 sticky-lg-top">
              <h1 className="h4 fw-bold mb-3">Explore books</h1>
              <label className="form-label fw-medium" htmlFor="genre">
                Genre
              </label>
              <select
                className="form-select"
                id="genre"
                value={genre}
                onChange={(event) => {
                  setPage(1)
                  setGenre(event.target.value)
                }}
              >
                {genres.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          <section className="col-12 col-lg-9" aria-labelledby="book-results-heading">
            <SearchBar value={query} onChange={handleQueryChange} onSubmit={handleSearch} isLive />
            <div className="d-flex justify-content-between align-items-center my-4">
              <h2 className="h5 fw-semibold mb-0" id="book-results-heading">
                {isSearchSettling ? 'Searching...' : `${books.length} books found`}
              </h2>
              {debouncedQuery ? <span className="text-secondary small">Results for "{debouncedQuery}"</span> : null}
            </div>

            {isLoading ? (
              <LoadingSpinner label="Searching books" />
            ) : error ? (
              <EmptyState title="Books could not load" message={error} />
            ) : books.length === 0 ? (
              <EmptyState title="No books found" message="Try a different search term or genre filter." />
            ) : (
              <div className="row g-4">
                {books.map((book) => (
                  <div className="col-12 col-md-6 col-xl-4" key={book.id}>
                    <BookCard book={book} />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5">
              <Pagination
                currentPage={pagination?.currentPage || page}
                totalPages={Math.max(pagination?.totalPages || 1, 1)}
                onPageChange={setPage}
              />
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

export default ExploreBooks
