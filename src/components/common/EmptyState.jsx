import React from 'react'
import { FiBookOpen } from 'react-icons/fi'

const EmptyState = ({ title, message }) => {
  return (
    <section className="text-center border rounded-3 bg-white p-5">
      <FiBookOpen className="text-secondary mb-3" size={36} aria-hidden="true" />
      <h2 className="h5 fw-semibold">{title}</h2>
      <p className="text-secondary mb-0">{message}</p>
    </section>
  )
}

export default EmptyState
