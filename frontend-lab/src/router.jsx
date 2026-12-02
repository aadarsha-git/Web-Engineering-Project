import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import NotFound from './pages/NotFound.jsx';
import Profile from './pages/Profile.jsx';
import RouteError from './pages/RouteError.jsx';
import UserDetail from './pages/UserDetail.jsx';
import Users from './pages/Users.jsx';
import { userDetailLoader } from './data/users.js';
import { createBrowserRouter } from 'react-router-dom';

/**
 * Bonus: a data router with a loader for /users/:id.
 *
 * The loader runs before UserDetail renders, so the detail page receives
 * ready data through useLoaderData(). A thrown Response becomes the nearest
 * errorElement (kept inside Layout here).
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: 'users', element: <Users /> },
      {
        path: 'users/:id',
        element: <UserDetail />,
        loader: userDetailLoader,
        errorElement: <RouteError />,
      },
      { path: 'login', element: <Login /> },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
