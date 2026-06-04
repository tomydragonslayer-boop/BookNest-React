import React, { useEffect, useState } from 'react'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isCurrent = true

    const loadNotifications = async () => {
      try {
        const result = await api.listNotifications()

        if (isCurrent) {
          setNotifications(result)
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

    loadNotifications()

    return () => {
      isCurrent = false
    }
  }, [])

  return (
    <main className="bg-light">
      <section className="container py-5">
        <h1 className="h2 fw-bold mb-4">Notifications</h1>
        {isLoading ? (
          <LoadingSpinner label="Loading notifications" />
        ) : error ? (
          <EmptyState title="Notifications could not load" message={error} />
        ) : notifications.length === 0 ? (
          <EmptyState title="No notifications" message="Account notifications will appear here." />
        ) : (
          <div className="d-flex flex-column gap-3">
            {notifications.map((item) => (
              <article className="bg-white border rounded-3 p-3" key={item._id || item.id}>
                <p className="mb-0">{item.message || item.title}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Notifications
