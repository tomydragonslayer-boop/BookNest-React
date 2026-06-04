import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiBookmark, FiBookOpen } from 'react-icons/fi'
import BookCard from '../components/book/BookCard'
import RatingStars from '../components/book/RatingStars'
import ReviewCard from '../components/book/ReviewCard'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'
import { useBooks } from '../hooks/useBooks'
import { useAuth } from '../hooks/useAuth'

const BookDetails = () => {
  const { bookId } = useParams()
  const { isAuthenticated } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookmarkMessage, setBookmarkMessage] = useState('')
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [isBookmarking, setIsBookmarking] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewText, setReviewText] = useState('')
  const [reviewMessage, setReviewMessage] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [coverFailed, setCoverFailed] = useState(false)
  const { books: relatedBooks } = useBooks({ genre: book?.genre, limit: 4 })

  useEffect(() => {
    let isCurrent = true

    const loadBook = async () => {
      setIsLoading(true)
      setError('')

      try {
        const [bookResult, reviewResult, bookmarkResult] = await Promise.all([
          api.getBook(bookId),
          api.getBookReviews(bookId),
          isAuthenticated ? api.listBookmarks().catch(() => []) : Promise.resolve([]),
        ])

        if (isCurrent) {
          setBook(bookResult)
          setReviews(reviewResult)
          setIsBookmarked(bookmarkResult.some((bookmark) => bookmark.book?.id === bookResult.id))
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

    loadBook()

    return () => {
      isCurrent = false
    }
  }, [bookId, isAuthenticated])

  const handleSaveBook = async () => {
    if (!isAuthenticated) {
      setBookmarkMessage('Please log in to save books to your library.')
      return
    }

    setBookmarkMessage('')
    setIsBookmarking(true)

    try {
      if (isBookmarked) {
        await api.removeBookmark(book.id)
        setIsBookmarked(false)
        setBookmarkMessage('Book removed from your library.')
      } else {
        await api.addBookmark(book.id)
        setIsBookmarked(true)
        setBookmarkMessage('Book saved to your library.')
      }
    } catch (requestError) {
      if (requestError.message.toLowerCase().includes('already bookmarked')) {
        setIsBookmarked(true)
      }
      setBookmarkMessage(requestError.message)
    } finally {
      setIsBookmarking(false)
    }
  }

  const handleReviewSubmit = async (event) => {
    event.preventDefault()

    if (!isAuthenticated) {
      setReviewMessage('Please log in to review this book.')
      return
    }

    if (!reviewRating) {
      setReviewMessage('Choose a star rating before submitting your review.')
      return
    }

    if (!reviewText.trim()) {
      setReviewMessage('Write a short review before submitting.')
      return
    }

    setReviewMessage('')
    setIsSubmittingReview(true)

    try {
      const createdReview = await api.createReview(book.id, {
        rating: reviewRating,
        text: reviewText.trim(),
      })
      const nextReviews = [createdReview, ...reviews]
      const nextAverage = nextReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / nextReviews.length

      setReviews(nextReviews)
      setBook((currentBook) => ({
        ...currentBook,
        rating: Number(nextAverage.toFixed(1)),
      }))
      setReviewRating(0)
      setReviewText('')
      setReviewMessage('Review posted. Thank you for sharing your thoughts.')
    } catch (requestError) {
      setReviewMessage(requestError.message)
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading book" />
  }

  if (!book || error) {
    return (
      <main className="container py-5">
        <EmptyState title="Book not found" message={error || 'The book you opened is not available in this library.'} />
      </main>
    )
  }

  const visibleRelatedBooks = relatedBooks.filter((item) => item.id !== book.id).slice(0, 3)

  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="row g-5">
          <aside className="col-12 col-lg-4">
            <div className="book-detail-cover shadow-sm">
              {book.cover && !coverFailed ? (
                <img className="img-fluid h-100 w-100 object-fit-cover rounded" src={book.cover} alt="" onError={() => setCoverFailed(true)} />
              ) : (
                'IMAGE'
              )}
            </div>
          </aside>
          <section className="col-12 col-lg-8">
            <span className="badge text-bg-light border mb-3">{book.genre}</span>
            <h1 className="display-6 fw-bold">{book.title}</h1>
            <p className="text-secondary fs-5">by {book.author}</p>
            <div className="d-flex align-items-center gap-2 mb-4">
              <RatingStars rating={book.rating} />
              <span className="text-secondary">{book.rating} rating</span>
            </div>
            <p className="lead text-secondary">{book.description}</p>
            <div className="d-flex flex-column flex-sm-row gap-3 mt-4">
              <Link className="btn btn-danger rounded-pill px-4" to={`/reader/${book.id}`}>
                <FiBookOpen className="me-2" aria-hidden="true" />
                Read book
              </Link>
              <button
                className={isBookmarked ? 'btn btn-danger rounded-pill px-4' : 'btn btn-outline-secondary rounded-pill px-4'}
                disabled={isBookmarking}
                type="button"
                onClick={handleSaveBook}
                aria-pressed={isBookmarked}
              >
                <FiBookmark className="me-2" aria-hidden="true" />
                {isBookmarked ? 'Saved' : 'Save book'}
              </button>
            </div>
            {bookmarkMessage ? <p className="text-secondary mt-3 mb-0">{bookmarkMessage}</p> : null}
          </section>
        </div>
      </section>

      <section className="container pb-5">
        <div className="row g-4">
          <section className="col-12 col-lg-7">
            <h2 className="h4 fw-bold mb-3">Reviews</h2>
            <form className="border rounded-3 bg-white p-3 mb-3" onSubmit={handleReviewSubmit}>
              <div className="d-flex flex-column gap-3">
                <div>
                  <label className="form-label fw-semibold mb-2">Your rating</label>
                  <div>
                    <RatingStars rating={reviewRating} onChange={setReviewRating} size={22} />
                  </div>
                </div>
                <div>
                  <label className="form-label fw-semibold" htmlFor="reviewText">
                    Your review
                  </label>
                  <textarea
                    className="form-control"
                    id="reviewText"
                    rows="4"
                    value={reviewText}
                    onChange={(event) => setReviewText(event.target.value)}
                    placeholder="Share what stood out to you about this book."
                  />
                </div>
                <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
                  <button className="btn btn-danger rounded-pill px-4" disabled={isSubmittingReview} type="submit">
                    {isSubmittingReview ? 'Posting' : 'Post review'}
                  </button>
                  {!isAuthenticated ? (
                    <Link className="text-secondary" to="/login">
                      Log in to post a review.
                    </Link>
                  ) : null}
                </div>
                {reviewMessage ? <p className="text-secondary small mb-0">{reviewMessage}</p> : null}
              </div>
            </form>
            <div className="d-flex flex-column gap-3">
              {reviews.length > 0 ? (
                reviews.map((review) => <ReviewCard key={review.id} review={review} />)
              ) : (
                <EmptyState title="No reviews yet" message="Reviews will appear here after readers post them." />
              )}
            </div>
          </section>
          <aside className="col-12 col-lg-5">
            <h2 className="h4 fw-bold mb-3">Related books</h2>
            <div className="row g-3">
              {visibleRelatedBooks.map((item) => (
                <div className="col-12" key={item.id}>
                  <BookCard book={item} />
                </div>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}

export default BookDetails
