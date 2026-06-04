import React, { useEffect, useState } from 'react'
import BookCard from '../components/book/BookCard'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'

const MyLibrary = () => {
  const [books, setBooks] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true

    const loadLibrary = async () => {
      try {
        const bookmarks = await api.listBookmarks()

        if (isCurrent) {
          setBooks(bookmarks.map((bookmark) => bookmark.book).filter(Boolean))
        }
      } catch (requestError) {
        if (isCurrent) {
          setError(requestError.message)
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadLibrary()

    return () => {
      isCurrent = false
    }
  }, [])

  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
          <div>
            <p className="text-uppercase text-secondary small fw-semibold mb-1">Personal shelf</p>
            <h1 className="h2 fw-bold mb-0">My Library</h1>
          </div>
          <button className="btn btn-outline-secondary rounded-pill px-4" type="button">
            Sort by recent
          </button>
        </div>
        {isLoading ? (
          <LoadingSpinner label="Loading library" />
        ) : error ? (
          <EmptyState title="Library could not load" message={error} />
        ) : books.length === 0 ? (
          <EmptyState title="No saved books yet" message="Saved books will appear here." />
        ) : (
          <div className="row g-4">
            {books.map((book) => (
              <div className="col-12 col-md-6 col-lg-3" key={book.id}>
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default MyLibrary
