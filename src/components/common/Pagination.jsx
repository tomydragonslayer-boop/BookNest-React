import React from 'react'

const Pagination = ({ currentPage = 1, totalPages = 1, onPageChange }) => {
  const goToPage = (page) => {
    if (!onPageChange || page < 1 || page > totalPages || page === currentPage) {
      return
    }

    onPageChange(page)
  }

  return (
    <nav aria-label="Book results pagination">
      <ul className="pagination justify-content-center mb-0">
        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
          <button className="page-link" type="button" onClick={() => goToPage(currentPage - 1)}>
            Previous
          </button>
        </li>
        <li className="page-item active" aria-current="page">
          <span className="page-link">{currentPage}</span>
        </li>
        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
          <button className="page-link" type="button" onClick={() => goToPage(currentPage + 1)}>
            Next
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default Pagination
