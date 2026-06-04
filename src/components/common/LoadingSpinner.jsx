import React from 'react'

const LoadingSpinner = ({ label = 'Loading' }) => {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 py-5">
      <div className="spinner-border text-danger" role="status" aria-hidden="true" />
      <span className="text-secondary">{label}</span>
    </div>
  )
}

export default LoadingSpinner
