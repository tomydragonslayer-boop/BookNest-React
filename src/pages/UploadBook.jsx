import React, { useState } from 'react'
import { Form, Formik } from 'formik'
import { useNavigate } from 'react-router-dom'
import * as Yup from 'yup'
import TextField from '../components/forms/TextField'
import { genres } from '../data/genres'
import { api } from '../services/api'

const validationSchema = Yup.object({
  title: Yup.string().required('Title is required'),
  author: Yup.string().required('Author is required'),
  genre: Yup.string().required('Genre is required'),
  description: Yup.string().min(20, 'Write at least 20 characters').required('Description is required'),
})

const UploadBook = () => {
  const navigate = useNavigate()
  const [uploadProgress, setUploadProgress] = useState(0)

  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-lg-8">
            <div className="bg-white border rounded-3 shadow-sm p-4 p-md-5">
              <p className="text-uppercase text-secondary small fw-semibold mb-2">Contribute</p>
              <h1 className="h2 fw-bold mb-4">Upload a book</h1>
              <Formik
                initialValues={{ title: '', author: '', genre: 'Fiction', description: '', bookFile: null, coverFile: null }}
                validationSchema={validationSchema}
                onSubmit={async (values, actions) => {
                  setUploadProgress(0)
                  try {
                    const book = await api.uploadBook(values, setUploadProgress)
                    navigate(`/books/${book.id}`)
                  } catch (error) {
                    actions.setStatus(error.message)
                  } finally {
                    actions.setSubmitting(false)
                  }
                }}
              >
                {({ setFieldValue, isSubmitting, status }) => (
                  <Form className="row g-4">
                    {status ? <div className="col-12"><div className="alert alert-danger mb-0">{status}</div></div> : null}
                    <div className="col-12 col-md-6">
                      <TextField label="Book title" name="title" />
                    </div>
                    <div className="col-12 col-md-6">
                      <TextField label="Author" name="author" />
                    </div>
                    <div className="col-12">
                      <label className="form-label fw-medium" htmlFor="genre">
                        Genre
                      </label>
                      <select className="form-select" id="genre" name="genre" onChange={(event) => setFieldValue('genre', event.target.value)}>
                        {genres.filter((genre) => genre !== 'All').map((genre) => (
                          <option key={genre} value={genre}>
                            {genre}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-12">
                      <TextField as="textarea" label="Description" name="description" rows="5" />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-medium" htmlFor="bookFile">
                        Book file
                      </label>
                      <input className="form-control" id="bookFile" name="bookFile" type="file" onChange={(event) => setFieldValue('bookFile', event.currentTarget.files[0])} />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label fw-medium" htmlFor="coverFile">
                        Cover image
                      </label>
                      <input className="form-control" id="coverFile" name="coverFile" type="file" onChange={(event) => setFieldValue('coverFile', event.currentTarget.files[0])} />
                    </div>
                    <div className="col-12">
                      <button className="btn btn-danger rounded-pill px-4" disabled={isSubmitting} type="submit">
                        {isSubmitting ? 'Uploading...' : 'Submit upload'}
                      </button>
                    </div>
                    {isSubmitting ? (
                      <div className="col-12">
                        <div className="progress" role="progressbar" aria-label="Upload progress" aria-valuenow={uploadProgress} aria-valuemin="0" aria-valuemax="100">
                          <div className="progress-bar bg-danger" style={{ width: `${uploadProgress}%` }}>
                            {uploadProgress}%
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default UploadBook
