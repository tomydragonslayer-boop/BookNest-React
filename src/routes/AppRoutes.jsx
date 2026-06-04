import React, { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import LoadingSpinner from '../components/common/LoadingSpinner'
import MainLayout from '../layouts/MainLayout'
import ProtectedRoute from './ProtectedRoute'

const Home = lazy(() => import('../pages/Home'))
const Login = lazy(() => import('../pages/Login'))
const Register = lazy(() => import('../pages/Register'))
const ExploreBooks = lazy(() => import('../pages/ExploreBooks'))
const BookDetails = lazy(() => import('../pages/BookDetails'))
const Reader = lazy(() => import('../pages/Reader'))
const UploadBook = lazy(() => import('../pages/UploadBook'))
const Profile = lazy(() => import('../pages/Profile'))
const MyLibrary = lazy(() => import('../pages/MyLibrary'))
const Settings = lazy(() => import('../pages/Settings'))
const Notifications = lazy(() => import('../pages/Notifications'))
const AdminDashboard = lazy(() => import('../pages/AdminDashboard'))
const Error404 = lazy(() => import('../pages/Error404'))

const withSuspense = (element) => <Suspense fallback={<LoadingSpinner />}>{element}</Suspense>

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    errorElement: withSuspense(<Error404 />),
    children: [
      { index: true, element: withSuspense(<Home />) },
      { path: 'login', element: withSuspense(<Login />) },
      { path: 'register', element: withSuspense(<Register />) },
      { path: 'explore', element: withSuspense(<ExploreBooks />) },
      { path: 'books/:bookId', element: withSuspense(<BookDetails />) },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'reader/:bookId', element: withSuspense(<Reader />) },
          { path: 'upload', element: withSuspense(<UploadBook />) },
          { path: 'profile', element: withSuspense(<Profile />) },
          { path: 'library', element: withSuspense(<MyLibrary />) },
          { path: 'settings', element: withSuspense(<Settings />) },
          { path: 'notifications', element: withSuspense(<Notifications />) },
          { path: 'admin', element: withSuspense(<AdminDashboard />) },
        ],
      },
      { path: '*', element: withSuspense(<Error404 />) },
    ],
  },
])

const AppRoutes = () => {
  return <RouterProvider router={router} />
}

export default AppRoutes
