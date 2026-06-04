import React from 'react'
import { ErrorMessage, Field } from 'formik'

const TextField = ({ label, name, as = 'input', type = 'text', ...props }) => {
  return (
    <div>
      <label className="form-label fw-medium" htmlFor={name}>
        {label}
      </label>
      <Field className="form-control" id={name} name={name} as={as} type={type} {...props} />
      <ErrorMessage className="invalid-feedback d-block" component="div" name={name} />
    </div>
  )
}

export default TextField
