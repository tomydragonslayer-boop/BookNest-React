import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'

const Notifications = () => {
  const navigate = useNavigate()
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

        if (result.some((item) => !item.isRead)) {
          await api.markAllNotificationsAsRead()
          window.dispatchEvent(new Event('booknest:notifications-read'))

          if (isCurrent) {
            setNotifications(result.map((item) => ({ ...item, isRead: true })))
          }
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

  const handleNotificationClick = async (notification) => {
    const id = notification._id || notification.id

    if (!notification.isRead && id) {
      try {
        await api.markNotificationAsRead(id)
      } catch {
        // The notification can still navigate if marking it read fails.
      }
    }

    if (notification.actionPath) {
      navigate(notification.actionPath)
    }
  }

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
              <button
                className={`notification-card bg-white border rounded-3 p-3 ${item.isRead ? '' : 'unread'}`}
                key={item._id || item.id}
                type="button"
                onClick={() => handleNotificationClick(item)}
              >
                <p className="mb-1">{item.message || item.title}</p>
                {item.relatedBook?.title ? <p className="text-secondary small mb-0">{item.relatedBook.title}</p> : null}
              </button>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Notifications
