import React from 'react'

const Settings = () => {
  return (
    <main className="bg-light">
      <section className="container py-5">
        <div className="bg-white border rounded-3 p-4 p-md-5">
          <h1 className="h2 fw-bold mb-4">Settings</h1>
          <div className="d-flex flex-column gap-4">
            <section>
              <h2 className="h5 fw-semibold">Reading preferences</h2>
              <div className="form-check form-switch">
                <input className="form-check-input" id="readingMode" type="checkbox" />
                <label className="form-check-label" htmlFor="readingMode">
                  Use dark reader by default
                </label>
              </div>
            </section>
            <section>
              <h2 className="h5 fw-semibold">Community</h2>
              <div className="form-check">
                <input className="form-check-input" id="reviewNotifications" type="checkbox" defaultChecked />
                <label className="form-check-label" htmlFor="reviewNotifications">
                  Notify me when readers review my uploads
                </label>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Settings
