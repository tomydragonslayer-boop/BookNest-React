import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FiBookOpen, FiSearch, FiUploadCloud } from 'react-icons/fi'
import BookCard from '../components/book/BookCard'
import { useBooks } from '../hooks/useBooks'
import FeaturedReading from '../assets/cozyspot.jpg'

const Home = () => {
  const {
    books: localFeaturedBooks,
    isLoading: isLocalFeaturedLoading,
    error: localFeaturedError,
  } = useBooks({ limit: 3, sortBy: 'averageRating', sortOrder: 'desc' })
  const {
    books: externalFeaturedBooks,
    isLoading: isExternalFeaturedLoading,
  } = useBooks({ includeExternal: true, externalLimit: 3, limit: 6, sortBy: 'averageRating', sortOrder: 'desc' })
  const featuredBooks = useMemo(() => {
    const seen = new Set()

    return [...localFeaturedBooks, ...externalFeaturedBooks]
      .filter((book) => {
        if (seen.has(book.id)) {
          return false
        }

        seen.add(book.id)
        return true
      })
      .slice(0, 3)
  }, [externalFeaturedBooks, localFeaturedBooks])

  const showFeaturedSkeletons = isLocalFeaturedLoading && featuredBooks.length === 0

  return (
    <main>
      <section className="hero-section">
        <div className="container py-5">
          <div className="row align-items-center g-5 py-lg-4">
            <div className="col-12 col-lg-6">
              <span className="badge text-bg-light border mb-3">Modern reading community</span>
              <h1 className="display-4 fw-bold text-dark mb-3">BookNest</h1>
              <p className="lead text-secondary mb-4">
                Discover thoughtful books, keep your library organized, and share reviews with readers who care about good stories and useful ideas.
              </p>
              <div className="d-flex flex-column flex-sm-row gap-3">
                <Link className="btn btn-danger btn-lg rounded-pill px-4" to="/explore">
                  Explore books
                </Link>
                <Link className="btn btn-outline-secondary btn-lg rounded-pill px-4" to="/upload">
                  Upload a book
                </Link>
              </div>
            </div>
            <div className="col-12 col-lg-6">
              <div className="reader-preview shadow-sm">
                <div className="reader-preview-cover"><img src={FeaturedReading} alt="Featured Reading"/></div>
                <div className="p-4">
                  <p className="text-uppercase text-secondary small fw-semibold mb-2">Featured reading</p>
                  <h2 className="h4 fw-bold">Quiet Pages</h2>
                  <p className="text-secondary mb-0">
                    A calm space for stories, study material, reviews, bookmarks, and reading progress.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4">
          {[
            { icon: FiSearch, title: 'Discover', text: 'Search by title, author, and genre.' },
            { icon: FiBookOpen, title: 'Read', text: 'Use focused layouts for comfortable reading.' },
            { icon: FiUploadCloud, title: 'Share', text: 'Upload books and contribute to the community.' },
          ].map((item) => (
            <article className="col-12 col-md-4" key={item.title}>
              <div className="feature-card h-100 p-4">
                <item.icon className="text-danger mb-3" size={28} aria-hidden="true" />
                <h2 className="h5 fw-semibold">{item.title}</h2>
                <p className="text-secondary mb-0">{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="container pb-5">
        <div className="d-flex justify-content-between align-items-end gap-3 mb-4">
          <div>
            <p className="text-uppercase text-secondary small fw-semibold mb-1">Recommended</p>
            <h2 className="h3 fw-bold mb-0">Featured books</h2>
          </div>
          <Link className="btn btn-link text-danger text-decoration-none" to="/explore">
            View all
          </Link>
        </div>
        <div className="row g-4">
          {featuredBooks.length > 0 ? (
            featuredBooks.map((book) => (
              <div className="col-12 col-md-6 col-lg-4" key={book.id}>
                <BookCard book={book} />
              </div>
            ))
          ) : showFeaturedSkeletons ? (
            Array.from({ length: 3 }, (_, index) => (
              <div className="col-12 col-md-6 col-lg-4" key={index}>
                <div className="book-card-skeleton" aria-hidden="true">
                  <div className="book-card-skeleton-cover" />
                  <div className="book-card-skeleton-body">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            ))
          ) : localFeaturedError ? (
            <p className="text-secondary mb-0">Featured books could not load right now.</p>
          ) : (
            <p className="text-secondary mb-0">Featured books will appear here when published books are available.</p>
          )}
        </div>
        {featuredBooks.length > 0 && isExternalFeaturedLoading ? (
          <p className="text-secondary small mb-0 mt-3">Loading more recommendations...</p>
        ) : null}
      </section>
    </main>
  )
}

export default Home
