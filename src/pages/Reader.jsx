import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { FiExternalLink, FiMinus, FiMoon, FiPlus, FiSave, FiSun } from 'react-icons/fi'
import EmptyState from '../components/common/EmptyState'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { api } from '../services/api'

const Reader = () => {
  const { bookId } = useParams()
  const [book, setBook] = useState(null)
  const [progressPercent, setProgressPercent] = useState(0)
  const [currentPage, setCurrentPage] = useState(1)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [fontSize, setFontSize] = useState(18)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [readerUrl, setReaderUrl] = useState('')

  useEffect(() => {
    let isCurrent = true

    const loadReader = async () => {
      setIsLoading(true)
      setError('')
      setStatus('')

      try {
        const reader = await api.getReaderBook(bookId)

        if (isCurrent) {
          setBook(reader.book)
          setProgressPercent(reader.progress.progressPercent || 0)
          setCurrentPage(reader.progress.currentPage || 1)
        }

        if (reader.book?.fileType === 'pdf') {
          try {
            const fileUrl = await api.getReaderFileUrl(bookId)

            if (isCurrent) {
              setReaderUrl(fileUrl)
            }
          } catch (fileError) {
            if (isCurrent) {
              setReaderUrl(reader.book.fileUrl || '')
              setStatus(`${fileError.message} Opening the original file source instead.`)
            }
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

    loadReader()

    return () => {
      isCurrent = false
    }
  }, [bookId])

  useEffect(() => {
    return () => {
      if (readerUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(readerUrl)
      }
    }
  }, [readerUrl])

  const saveProgress = async () => {
    setIsSaving(true)
    setStatus('')

    try {
      await api.saveReadingProgress(bookId, {
        progressPercent,
        currentPage,
      })
      setStatus('Progress saved.')
    } catch (requestError) {
      setStatus(requestError.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <LoadingSpinner label="Loading reader" />
  }

  if (error || !book) {
    return (
      <main className="container py-5">
        <EmptyState title="Reader unavailable" message={error || 'This book could not be loaded for reading.'} />
      </main>
    )
  }

  return (
    <main className={isDarkMode ? 'reader-page reader-page-dark' : 'reader-page'}>
      <section className="container py-4">
        <div className="reader-toolbar d-flex flex-column flex-md-row justify-content-between gap-3 mb-4">
          <div>
            <p className="text-secondary small mb-1">Reading now</p>
            <h1 className="h4 fw-bold mb-0">{book.title}</h1>
            <p className="text-secondary mb-0">by {book.author}</p>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-outline-secondary rounded-circle" type="button" onClick={() => setFontSize((size) => Math.max(16, size - 1))} aria-label="Decrease font size">
              <FiMinus aria-hidden="true" />
            </button>
            <button className="btn btn-outline-secondary rounded-circle" type="button" onClick={() => setFontSize((size) => Math.min(22, size + 1))} aria-label="Increase font size">
              <FiPlus aria-hidden="true" />
            </button>
            <button className="btn btn-danger rounded-pill px-3" type="button" onClick={() => setIsDarkMode((value) => !value)}>
              {isDarkMode ? <FiSun className="me-2" aria-hidden="true" /> : <FiMoon className="me-2" aria-hidden="true" />}
              {isDarkMode ? 'Light' : 'Dark'}
            </button>
          </div>
        </div>

        <div className="reader-progress-panel bg-white border rounded-3 p-3 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-12 col-md-6">
              <label className="form-label fw-medium" htmlFor="readerProgress">
                Reading progress
              </label>
              <input
                className="form-range"
                id="readerProgress"
                max="100"
                min="0"
                type="range"
                value={progressPercent}
                onChange={(event) => setProgressPercent(Number(event.target.value))}
              />
              <div className="progress" role="progressbar" aria-label="Reading progress" aria-valuenow={progressPercent} aria-valuemin="0" aria-valuemax="100">
                <div className="progress-bar bg-danger" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            <div className="col-6 col-md-2">
              <label className="form-label fw-medium" htmlFor="readerPage">
                Page
              </label>
              <input
                className="form-control"
                id="readerPage"
                min="1"
                type="number"
                value={currentPage}
                onChange={(event) => setCurrentPage(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
            <div className="col-6 col-md-4 d-flex gap-2">
              <button className="btn btn-danger rounded-pill px-3" disabled={isSaving} type="button" onClick={saveProgress}>
                <FiSave className="me-2" aria-hidden="true" />
                {isSaving ? 'Saving' : 'Save'}
              </button>
              <a className="btn btn-outline-secondary rounded-pill px-3" href={book.fileUrl} rel="noreferrer" target="_blank">
                <FiExternalLink className="me-2" aria-hidden="true" />
                Open
              </a>
            </div>
          </div>
          {status ? <p className="text-secondary small mb-0 mt-2">{status}</p> : null}
        </div>

        {book.fileType === 'pdf' ? (
          readerUrl ? (
            <iframe className="reader-frame" src={`${readerUrl}#page=${currentPage}`} title={`${book.title} reader`} />
          ) : (
            <div className="reader-frame d-flex align-items-center justify-content-center p-4">
              <EmptyState title="PDF not loaded" message="The book metadata loaded, but the PDF file URL is missing." />
            </div>
          )
        ) : (
          <article className="reader-content mx-auto bg-white border rounded-3 p-4" style={{ fontSize }}>
            <h2 className="h5 fw-bold">EPUB reader support</h2>
            <p className="text-secondary">
              This book is available as an EPUB file. Open it in a compatible reader while BookNest tracks your saved progress here.
            </p>
            <Link className="btn btn-outline-danger rounded-pill" to={`/books/${book.id}`}>
              Back to details
            </Link>
          </article>
        )}
      </section>
    </main>
  )
}

export default Reader
