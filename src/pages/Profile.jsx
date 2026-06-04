import React, { useEffect, useRef, useState } from 'react'
import { FiCamera } from 'react-icons/fi'
import BookCard from '../components/book/BookCard'
import EmptyState from '../components/common/EmptyState'
import { api } from '../services/api'
import { useAuth } from '../hooks/useAuth'

const Profile = () => {
  const { user, uploadProfileImage } = useAuth()
  const [savedBooks, setSavedBooks] = useState([])
  const [avatarStatus, setAvatarStatus] = useState('')
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    let isCurrent = true

    const loadSavedBooks = async () => {
      try {
        const bookmarks = await api.listBookmarks()

        if (isCurrent) {
          setSavedBooks(bookmarks.map((bookmark) => bookmark.book).filter(Boolean).slice(0, 3))
        }
      } catch {
        if (isCurrent) {
          setSavedBooks([])
        }
      }
    }

    loadSavedBooks()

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
          {[`${savedBooks.length} saved books`, 'Uploads to Database', 'Reading stats pending'].map((item) => (
            <article className="col-12 col-md-4" key={item}>
              <div className="bg-white border rounded-3 p-4 h-100">
                <p className="h4 fw-bold mb-0">{item}</p>
              </div>
            </article>
          ))}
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
