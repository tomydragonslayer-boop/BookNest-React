import React from 'react'
import { Form, Formik } from 'formik'
import { Link, useNavigate } from 'react-router-dom'
import * as Yup from 'yup'
import TextField from '../components/forms/TextField'
import { useAuth } from '../hooks/useAuth'

const validationSchema = Yup.object({
  name: Yup.string().min(2, 'Name is too short').required('Name is required'),
  email: Yup.string().email('Enter a valid email address').required('Email is required'),
  password: Yup.string()
    .min(8, 'Use at least 8 characters')
    .matches(/[a-z]/, 'Add a lowercase letter')
    .matches(/[A-Z]/, 'Add an uppercase letter')
    .matches(/[0-9]/, 'Add a number')
    .matches(/[^A-Za-z0-9]/, 'Add a special character')
    .required('Password is required'),
})

const Register = () => {
  const { register } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="auth-page">
      <section className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="auth-card bg-white border rounded-3 shadow-sm p-4 p-md-5">
              <p className="text-uppercase text-secondary small fw-semibold mb-2">Join the community</p>
              <h1 className="h2 fw-bold mb-4">Create your account</h1>

              <Formik
                initialValues={{ name: '', email: '', password: '' }}
                validationSchema={validationSchema}
                onSubmit={async (values, actions) => {
                  try {
                    await register(values)
                    navigate('/profile')
                  } catch (error) {
                    actions.setStatus(error.message)
                  } finally {
                    actions.setSubmitting(false)
                  }
                }}
              >
                {({ isSubmitting, status }) => (
                  <Form className="d-flex flex-column gap-3">
                    {status ? <div className="alert alert-danger mb-0">{status}</div> : null}
                    <TextField label="Full name" name="name" />
                    <TextField label="Email address" name="email" type="email" />
                    <TextField label="Password" name="password" type="password" />
                    <button className="btn btn-danger rounded-pill mt-2" disabled={isSubmitting} type="submit">
                      {isSubmitting ? 'Creating account...' : 'Register'}
                    </button>
                  </Form>
                )}
              </Formik>

              <p className="text-secondary text-center mt-4 mb-0">
                Already have an account?{' '}
                <Link className="text-danger text-decoration-none fw-semibold" to="/login">
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Register
