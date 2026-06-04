import React from 'react'
import RatingStars from './RatingStars'

const ReviewCard = ({ review }) => {
  return (
    <article className="border rounded-3 bg-white p-3">
      <div className="d-flex justify-content-between gap-3">
        <h3 className="h6 fw-semibold mb-1">{review.name}</h3>
        <RatingStars rating={review.rating} />
      </div>
      <p className="text-secondary mb-0">{review.body}</p>
    </article>
  )
}

export default ReviewCard
