import React, { useEffect, useMemo, useState } from 'react'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import RatingStars from '../components/book/RatingStars'
import { api } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const getDisplayName = (user) => user?.name || [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'Unknown user'

const AdminDashboard = () => {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [activity, setActivity] = useState(null)
  const [selectedUserId, setSelectedUserId] = useState('')
  const [selectedUserActivity, setSelectedUserActivity] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')

  const isSuperAdmin = currentUser?.role === 'superadmin'
  const selectedUser = selectedUserActivity?.user

  const loadAdminData = async () => {
    setError('')

    const [userResult, activityResult] = await Promise.all([
      api.listAdminUsers(),
      api.getAdminActivity(),
    ])

    setUsers(userResult)
    setActivity(activityResult)
    setSelectedUserId((currentSelectedUserId) => currentSelectedUserId || userResult[0]?.id || '')
  }

  useEffect(() => {
    let isCurrent = true

    const load = async () => {
      try {
        const [userResult, activityResult] = await Promise.all([
          api.listAdminUsers(),
          api.getAdminActivity(),
        ])

        if (isCurrent) {
          setUsers(userResult)
          setActivity(activityResult)
          setSelectedUserId(userResult[0]?.id || '')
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

    load()

    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    let isCurrent = true

    const loadUserActivity = async () => {
      if (!selectedUserId) {
        setSelectedUserActivity(null)
        return
      }

      setIsDetailLoading(true)

      try {
        const result = await api.getAdminUserActivity(selectedUserId)

        if (isCurrent) {
          setSelectedUserActivity(result)
        }
      } catch (requestError) {
        if (isCurrent) {
          setStatus(requestError.message)
          setSelectedUserActivity(null)
        }
      } finally {
        if (isCurrent) {
          setIsDetailLoading(false)
        }
      }
    }

    loadUserActivity()

    return () => {
      isCurrent = false
    }
  }, [selectedUserId])

  const refreshSelectedUser = async () => {
    if (!selectedUserId) {
      return
    }

    const result = await api.getAdminUserActivity(selectedUserId)
    setSelectedUserActivity(result)
  }

  const runAction = async (action, successMessage) => {
    setStatus('')

    try {
      await action()
      await loadAdminData()
      await refreshSelectedUser()
      setStatus(successMessage)
    } catch (requestError) {
      setStatus(requestError.message)
    }
  }

  const cards = useMemo(() => {
    if (!activity) {
      return []
    }

    return [
      ['Number of uploads', activity.stats.totalBooks],
      ['Active users', activity.stats.activeUsers],
      ['Pending uploads', activity.stats.pendingUploads],
      ['Reviews', activity.stats.totalReviews],
    ]
  }, [activity])

  if (isLoading) {
    return <LoadingSpinner label="Loading admin dashboard" />
  }

  if (error) {
    return (
      <main className="container py-5">
        <EmptyState title="Admin data could not load" message={error} />
      </main>
    )
  }

  return (
    <main className="bg-light">
      <section className="container py-5">
        <p className="text-uppercase text-secondary small fw-semibold mb-1">Admin</p>
        <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
          <div>
            <h1 className="h2 fw-bold mb-1">Dashboard</h1>
            <p className="text-secondary mb-0">{isSuperAdmin ? 'Superadmin controls enabled.' : 'Manage users, reviews, and uploads.'}</p>
          </div>
          {status ? <p className="text-secondary small mb-0 align-self-lg-end">{status}</p> : null}
        </div>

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
          <section className="col-12 col-xl-4">
            <h2 className="h4 fw-bold mb-3">Users</h2>
            <div className="bg-white border rounded-3 overflow-hidden">
              {users.map((item) => (
                <button
                  className={`admin-user-row ${selectedUserId === item.id ? 'active' : ''}`}
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedUserId(item.id)}
                >
                  <span>
                    <strong>{getDisplayName(item)}</strong>
                    <small>{item.email}</small>
                  </span>
                  <span className="badge text-bg-light border">{item.role}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="col-12 col-xl-8">
            <h2 className="h4 fw-bold mb-3">User activity</h2>
            {isDetailLoading ? (
              <LoadingSpinner label="Loading user activity" />
            ) : selectedUser ? (
              <div className="bg-white border rounded-3 p-4">
                <div className="d-flex flex-column flex-lg-row justify-content-between gap-3 mb-4">
                  <div>
                    <h3 className="h5 fw-bold mb-1">{getDisplayName(selectedUser)}</h3>
                    <p className="text-secondary mb-0">{selectedUser.email}</p>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <button
                      className="btn btn-outline-secondary rounded-pill"
                      type="button"
                      onClick={() => runAction(() => api.updateAdminUserStatus(selectedUser.id || selectedUser._id, !selectedUser.isActive), 'User status updated.')}
                    >
                      {selectedUser.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                    {isSuperAdmin && selectedUser.role !== 'superadmin' ? (
                      <button
                        className="btn btn-outline-secondary rounded-pill"
                        type="button"
                        onClick={() => runAction(() => api.updateAdminUserRole(selectedUser.id || selectedUser._id, selectedUser.role === 'admin' ? 'user' : 'admin'), 'User role updated.')}
                      >
                        {selectedUser.role === 'admin' ? 'Demote admin' : 'Promote admin'}
                      </button>
                    ) : null}
                    <button
                      className="btn btn-danger rounded-pill"
                      type="button"
                      onClick={() => runAction(() => api.deleteAdminUser(selectedUser.id || selectedUser._id), 'User account removed.')}
                    >
                      Remove account
                    </button>
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <article className="col-12 col-md-4">
                    <div className="border rounded-3 p-3 h-100">
                      <p className="text-secondary mb-1">Uploads</p>
                      <p className="h4 fw-bold mb-0">{selectedUserActivity.stats.uploads}</p>
                    </div>
                  </article>
                  <article className="col-12 col-md-4">
                    <div className="border rounded-3 p-3 h-100">
                      <p className="text-secondary mb-1">Reviews</p>
                      <p className="h4 fw-bold mb-0">{selectedUserActivity.stats.reviews}</p>
                    </div>
                  </article>
                  <article className="col-12 col-md-4">
                    <div className="border rounded-3 p-3 h-100">
                      <p className="text-secondary mb-1">Books read</p>
                      <p className="h4 fw-bold mb-0">{selectedUserActivity.stats.booksRead}</p>
                    </div>
                  </article>
                </div>

                <div className="row g-4">
                  <section className="col-12 col-lg-6">
                    <h4 className="h6 fw-bold">Uploads</h4>
                    <div className="d-flex flex-column gap-2">
                      {selectedUserActivity.uploads.length > 0 ? (
                        selectedUserActivity.uploads.map((book) => (
                          <article className="border rounded-3 p-3" key={book._id || book.id}>
                            <p className="fw-semibold mb-1">{book.title}</p>
                            <p className="text-secondary small mb-2">by {book.author}</p>
                            <div className="d-flex flex-wrap gap-2">
                              <button
                                className="btn btn-sm btn-outline-secondary rounded-pill"
                                type="button"
                                onClick={() => runAction(() => api.updateAdminBookStatus(book._id || book.id, !book.isPublished), 'Upload status updated.')}
                              >
                                {book.isPublished ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger rounded-pill"
                                type="button"
                                onClick={() => runAction(() => api.deleteAdminBook(book._id || book.id), 'Upload removed.')}
                              >
                                Remove
                              </button>
                            </div>
                          </article>
                        ))
                      ) : (
                        <p className="text-secondary small mb-0">No uploads yet.</p>
                      )}
                    </div>
                  </section>

                  <section className="col-12 col-lg-6">
                    <h4 className="h6 fw-bold">Reviews</h4>
                    <div className="d-flex flex-column gap-2">
                      {selectedUserActivity.reviews.length > 0 ? (
                        selectedUserActivity.reviews.map((review) => (
                          <article className="border rounded-3 p-3" key={review._id || review.id}>
                            <div className="d-flex justify-content-between gap-3">
                              <p className="fw-semibold mb-1">{review.book?.title || 'Unknown book'}</p>
                              <RatingStars rating={review.rating} />
                            </div>
                            <p className="text-secondary small mb-2">{review.text}</p>
                            <button
                              className="btn btn-sm btn-outline-danger rounded-pill"
                              type="button"
                              onClick={() => runAction(() => api.deleteAdminReview(review._id || review.id), 'Review removed.')}
                            >
                              Remove review
                            </button>
                          </article>
                        ))
                      ) : (
                        <p className="text-secondary small mb-0">No reviews yet.</p>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <EmptyState title="No user selected" message="Choose a user to inspect their activity." />
            )}
          </section>
        </div>

        <div className="row g-4 mt-1">
          <section className="col-12 col-lg-6">
            <h2 className="h4 fw-bold mb-3">Recent uploads</h2>
            <div className="d-flex flex-column gap-3">
              {activity.recentUploads.length > 0 ? (
                activity.recentUploads.map((book) => (
                  <article className="bg-white border rounded-3 p-3" key={book._id || book.id}>
                    <p className="fw-semibold mb-1">{book.title}</p>
                    <p className="text-secondary small mb-0">
                      by {book.author} {'\u00b7'} uploaded by {book.uploadedBy?.email || 'Unknown user'}
                    </p>
                  </article>
                ))
              ) : (
                <EmptyState title="No uploads yet" message="Book uploads will appear here." />
              )}
            </div>
          </section>
          <section className="col-12 col-lg-6">
            <h2 className="h4 fw-bold mb-3">Recent reviews</h2>
            <div className="d-flex flex-column gap-3">
              {activity.recentReviews.length > 0 ? (
                activity.recentReviews.map((review) => (
                  <article className="bg-white border rounded-3 p-3" key={review._id || review.id}>
                    <div className="d-flex justify-content-between gap-3">
                      <p className="fw-semibold mb-1">{review.book?.title || 'Unknown book'}</p>
                      <RatingStars rating={review.rating} />
                    </div>
                    <p className="text-secondary small mb-1">{review.text}</p>
                    <p className="text-secondary small mb-0">{review.user?.email || 'Unknown user'}</p>
                  </article>
                ))
              ) : (
                <EmptyState title="No reviews yet" message="Reader reviews will appear here." />
              )}
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

export default AdminDashboard
