import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookmark } from 'react-icons/fi'
import RatingStars from './RatingStars'

const BookCard = ({ book }) => {
  const [coverFailed, setCoverFailed] = useState(false)
  const detailsLink = book.isExternal ? book.externalUrl : `/books/${book.id}`

  return (
    <article className="card book-card h-100 border-0 shadow-sm">
      <div className="book-cover d-flex align-items-center justify-content-center rounded-top">
        {book.cover && !coverFailed ? (
          <img className="img-fluid h-100 w-100 object-fit-cover" src={book.cover} alt="" onError={() => setCoverFailed(true)} />
        ) : (
          <span className="book-cover-fallback">IMAGE</span>
        )}
      </div>
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between gap-3">
          <span className="badge text-bg-light border">{book.genre}</span>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" type="button" aria-label="Save book" disabled={book.isExternal}>
            <FiBookmark aria-hidden="true" />
          </button>
        </div>
        <h2 className="h5 fw-semibold mt-3 mb-1">{book.title}</h2>
        <p className="text-secondary small mb-2">by {book.author}</p>
        <div className="d-flex align-items-center gap-2 mb-3">
          <RatingStars rating={book.rating} />
          <span className="small text-secondary">{book.rating}</span>
        </div>
        <p className="text-secondary small flex-grow-1">{book.description}</p>
        {book.isExternal ? (
          <a className="btn btn-outline-danger rounded-pill mt-2" href={detailsLink} rel="noreferrer" target="_blank">
            View preview
          </a>
        ) : (
          <Link className="btn btn-outline-danger rounded-pill mt-2" to={detailsLink}>
            View details
          </Link>
        )}
      </div>
    </article>
  )
}

export default BookCard
