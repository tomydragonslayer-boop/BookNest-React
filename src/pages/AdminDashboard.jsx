import React, { useEffect, useState } from 'react'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'

const AdminDashboard = () => {
  const [stats, setStats] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true

    const loadAdminData = async () => {
      try {
        const [users, books, activity] = await Promise.all([
          api.listAdminUsers(),
          api.listAdminBooks(),
          api.getAdminActivity(),
        ])

        if (isCurrent) {
          setStats({
            pendingUploads: books.filter((book) => !book.isPublished).length,
            activeUsers: users.filter((user) => user.isActive).length,
            publishedBooks: books.filter((book) => book.isPublished).length,
            totalComments: activity.stats.totalComments,
            recentUploads: activity.recentUploads,
            recentComments: activity.recentComments,
          })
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

    loadAdminData()

    return () => {
      isCurrent = false
    }
  }, [])

  const cards = stats
    ? [
        ['Pending uploads', stats.pendingUploads],
        ['Published books', stats.publishedBooks],
        ['Active users', stats.activeUsers],
        ['Comments', stats.totalComments],
      ]
    : []

  return (
    <main className="bg-light">
      <section className="container py-5">
        <p className="text-uppercase text-secondary small fw-semibold mb-1">Admin</p>
        <h1 className="h2 fw-bold mb-4">Dashboard</h1>
        {isLoading ? (
          <LoadingSpinner label="Loading admin dashboard" />
        ) : error ? (
          <EmptyState title="Admin data could not load" message={error} />
        ) : (
          <>
          <div className="row g-4">
            {cards.map(([label, value]) => (
              <article className="col-12 col-md-6 col-xl-3" key={label}>
                <div className="bg-white border rounded-3 p-4">
                  <p className="text-secondary mb-1">{label}</p>
                  <p className="h3 fw-bold mb-0">{value}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="row g-4 mt-1">
            <section className="col-12 col-lg-6">
              <h2 className="h4 fw-bold mb-3">Recent uploads</h2>
              <div className="d-flex flex-column gap-3">
                {stats.recentUploads.length > 0 ? (
                  stats.recentUploads.map((book) => (
                    <article className="bg-white border rounded-3 p-3" key={book._id}>
                      <p className="fw-semibold mb-1">{book.title}</p>
                      <p className="text-secondary small mb-0">
                        by {book.author} · uploaded by {book.uploadedBy?.email || 'Unknown user'}
                      </p>
                    </article>
                  ))
                ) : (
                  <EmptyState title="No uploads yet" message="Book uploads will appear here." />
                )}
              </div>
            </section>
            <section className="col-12 col-lg-6">
              <h2 className="h4 fw-bold mb-3">Recent comments</h2>
              <div className="d-flex flex-column gap-3">
                {stats.recentComments.length > 0 ? (
                  stats.recentComments.map((comment) => (
                    <article className="bg-white border rounded-3 p-3" key={comment._id}>
                      <p className="mb-1">{comment.isDeleted ? 'This comment has been deleted' : comment.text}</p>
                      <p className="text-secondary small mb-0">
                        {comment.user?.email || 'Unknown user'} on {comment.book?.title || 'Unknown book'}
                      </p>
                    </article>
                  ))
                ) : (
                  <EmptyState title="No comments yet" message="Reader comments will appear here." />
                )}
              </div>
            </section>
          </div>
          </>
        )}
      </section>
    </main>
  )
}

export default AdminDashboard
