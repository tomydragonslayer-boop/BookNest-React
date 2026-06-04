import React from 'react'
import { FaStar, FaRegStar } from 'react-icons/fa'

const RatingStars = ({ rating = 0, onChange, size = 16 }) => {
  const roundedRating = Math.round(rating)
  const isInteractive = typeof onChange === 'function'

  return (
    <span className="d-inline-flex align-items-center gap-1" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => {
        const value = index + 1
        const icon =
          index < roundedRating ? (
            <FaStar className="text-warning" size={size} aria-hidden="true" />
          ) : (
            <FaRegStar className="text-warning" size={size} aria-hidden="true" />
          )

        return isInteractive ? (
          <button
            className="rating-star-button"
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-label={`Rate ${value} out of 5 stars`}
          >
            {icon}
          </button>
        ) : (
          <React.Fragment key={value}>{icon}</React.Fragment>
        )
      })}
    </span>
  )
}

export default RatingStars
