import React, { useEffect, useRef, useState } from 'react'
import { FiCamera, FiChevronDown, FiChevronUp } from 'react-icons/fi'
import BookCard from '../components/book/BookCard'
import EmptyState from '../components/common/EmptyState'
import { api } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const Profile = () => {
  const { user, uploadProfileImage } = useAuth()
  const [savedBooks, setSavedBooks] = useState([])
  const [savedBookCount, setSavedBookCount] = useState(0)
  const [profileActivity, setProfileActivity] = useState({
    uploads: [],
    stats: {
      uploads: 0,
      booksRead: 0,
    },
  })
  const [showUploads, setShowUploads] = useState(false)
  const [avatarStatus, setAvatarStatus] = useState('')
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    let isCurrent = true

    const loadProfileData = async () => {
      try {
        const [bookmarks, activity] = await Promise.all([
          api.listBookmarks(),
          api.getProfileActivity(),
        ])

        if (isCurrent) {
          const visibleBooks = bookmarks.map((bookmark) => bookmark.book).filter(Boolean)
          setSavedBookCount(visibleBooks.length)
          setSavedBooks(visibleBooks.slice(0, 3))
          setProfileActivity(activity)
        }
      } catch {
        if (isCurrent) {
          setSavedBooks([])
          setSavedBookCount(0)
          setProfileActivity({
            uploads: [],
            stats: {
              uploads: 0,
              booksRead: 0,
            },
          })
        }
      }
    }

    loadProfileData()

    return () => {
      isCurrent = false
    }
  }, [])

  const userInitials = (user?.name || user?.email || 'BookNest Reader')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleProfileImageChange = async (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    setAvatarStatus('')
    setIsUploadingAvatar(true)

    try {
      await uploadProfileImage(file)
      setAvatarStatus('Profile image updated.')
    } catch (requestError) {
      setAvatarStatus(requestError.message)
    } finally {
      setIsUploadingAvatar(false)
      event.target.value = ''
    }
  }

  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="profile-hero bg-white border rounded-3 p-4 p-md-5 mb-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center gap-4">
            <div>
              <button
                className="profile-avatar profile-avatar-button d-flex align-items-center justify-content-center"
                disabled={isUploadingAvatar}
                type="button"
                onClick={handleAvatarClick}
                aria-label="Upload profile image"
              >
                {user?.profileImage ? (
                  <img src={user.profileImage} alt="" />
                ) : (
                  <span>{userInitials || 'BN'}</span>
                )}
                <span className="profile-avatar-overlay">
                  <FiCamera aria-hidden="true" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                className="visually-hidden"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleProfileImageChange}
              />
            </div>
            <div>
              <h1 className="h2 fw-bold mb-1">{user?.name || 'BookNest Reader'}</h1>
              <p className="text-secondary mb-0">{user?.email || 'reader@example.com'}</p>
              {avatarStatus ? <p className="text-secondary small mb-0 mt-2">{avatarStatus}</p> : null}
              {isUploadingAvatar ? <p className="text-secondary small mb-0 mt-2">Uploading image...</p> : null}
            </div>
          </div>
        </div>

        <div className="row g-4 mb-5">
          <article className="col-12 col-md-4">
            <div className="bg-white border rounded-3 p-4 h-100">
              <p className="text-secondary mb-1">Saved books</p>
              <p className="h4 fw-bold mb-0">{savedBookCount}</p>
            </div>
          </article>
          <article className="col-12 col-md-4">
            <div className="bg-white border rounded-3 p-4 h-100">
              <button className="profile-stat-toggle" type="button" onClick={() => setShowUploads((value) => !value)} aria-expanded={showUploads}>
                <span>
                  <span className="text-secondary d-block mb-1">Personal Uploads</span>
                  <span className="h4 fw-bold mb-0">{profileActivity.stats.uploads}</span>
                </span>
                {showUploads ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
              </button>
              {showUploads ? (
                <div className="profile-upload-list mt-3">
                  {profileActivity.uploads.length > 0 ? (
                    profileActivity.uploads.map((book) => (
                      <p className="small text-secondary mb-2" key={book.id || book._id}>
                        "{book.title}" by {book.author}
                      </p>
                    ))
                  ) : (
                    <p className="small text-secondary mb-0">No personal uploads yet.</p>
                  )}
                </div>
              ) : null}
            </div>
          </article>
          <article className="col-12 col-md-4">
            <div className="bg-white border rounded-3 p-4 h-100">
              <p className="text-secondary mb-1">Books read</p>
              <p className="h4 fw-bold mb-0">{profileActivity.stats.booksRead}</p>
            </div>
          </article>
        </div>

        <section>
          <h2 className="h4 fw-bold mb-3">Saved books</h2>
          {savedBooks.length > 0 ? (
            <div className="row g-4">
              {savedBooks.map((book) => (
                <div className="col-12 col-md-6 col-lg-4" key={book.id}>
                  <BookCard book={book} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No saved books yet" message="Books you save will appear on your profile." />
          )}
        </section>
      </section>
    </main>
  )
}

export default Profile
