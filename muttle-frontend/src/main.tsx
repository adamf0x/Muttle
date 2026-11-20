import ReactDom from 'react-dom/client'
import App from './App.tsx'
import { createBrowserRouter, RouterContextProvider, RouterProvider, type LoaderFunctionArgs } from 'react-router'
import React from 'react'
import Home from './pages/Home'
import "./global.scss";
import { authMiddleware } from './middleware/authMiddleware.ts'
import { adminMiddleware } from './middleware/adminMiddleware.ts'
import { accessTokenContext, userContext } from './utils/context.ts'
import Error from './components/Error';
import Account from './pages/Account/Account.tsx'
import Admin from './pages/Admin'

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    id: "root",
    loader: appLoader,
    middleware: [authMiddleware],
    children: [
      {
        index: true,
        element: <Home />,
        errorElement: <Error errorMessage=""/>,
        loader: async () => null
      },
      {
        path: "/account",
        element: <Account />,
        loader: async () => null
      },
      {
        path:"/admin",
        element: <Admin/>,
        middleware: [adminMiddleware]
      }
    ]
  },
], {
  getContext() {
    let context = new RouterContextProvider();
    return context;
  },
});

async function appLoader({ context }: LoaderFunctionArgs) {
  const user = context.get(userContext);
  const token = context.get(accessTokenContext);
  return { user, token }
}

ReactDom.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
