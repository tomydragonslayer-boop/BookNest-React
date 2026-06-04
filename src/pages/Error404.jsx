import React from 'react'
import { Link } from 'react-router-dom'

const Error404 = () => {
  return (
    <main className="min-vh-100 d-flex align-items-center bg-light">
      <section className="container py-5">
        <div className="row justify-content-center text-center">
          <div className="col-12 col-md-10 col-lg-7">
            <p className="text-uppercase text-secondary fw-semibold mb-2">
              404 error
            </p>
            <h1 className="display-5 fw-bold text-dark mb-3">
              This page is not on the shelf.
            </h1>
            <p className="lead text-secondary mb-4">
              The page you are looking for may have been moved, renamed, or is no
              longer available.
            </p>

            <div className="d-flex flex-column flex-sm-row justify-content-center gap-3">
              <Link to="/" className="btn btn-danger rounded-pill px-4">
                Back to home
              </Link>
              <Link to="/explore" className="btn btn-outline-secondary rounded-pill px-4">
                Explore books
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Error404
