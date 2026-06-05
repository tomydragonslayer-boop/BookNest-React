import React from 'react'
import { Form, Formik } from 'formik'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import * as Yup from 'yup'
import TextField from '../components/forms/TextField'
import { useAuth } from '../hooks/useAuth'

const validationSchema = Yup.object({
  email: Yup.string().email('Enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Use at least 6 characters').required('Password is required'),
})

const Login = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/profile'

  return (
    <main className="auth-page">
      <section className="container py-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="auth-card bg-white border rounded-3 shadow-sm p-4 p-md-5">
              <p className="text-uppercase text-secondary small fw-semibold mb-2">Welcome back</p>
              <h1 className="h2 fw-bold mb-4">Login to BookNest</h1>

              <Formik
                initialValues={{ email: '', password: '' }}
                validationSchema={validationSchema}
                onSubmit={async (values, actions) => {
                  try {
                    await login(values)
                    navigate(redirectTo)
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
                    <TextField label="Email address" name="email" type="email" />
                    <TextField label="Password" name="password" type="password" />
                    <button className="btn btn-danger rounded-pill mt-2" disabled={isSubmitting} type="submit">
                      {isSubmitting ? 'Logging in...' : 'Login'}
                    </button>
                    {/* <button className="btn btn-outline-secondary rounded-pill" disabled type="button">
                      Continue with Google
                    </button> */}
                  </Form>
                )}
              </Formik>

              <p className="text-secondary text-center mt-4 mb-0">
                New to BookNest?{' '}
                <Link className="text-danger text-decoration-none fw-semibold" to="/register">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Login
