
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useParams,
} from 'react-router'

import { ComparePage } from './pages/ComparePage'
import { SearchPage } from './pages/SearchPage'
import { DocumentDetailPage } from './pages/DocumentDetailPage'
import { DocumentsPage } from './pages/DocumentsPage'
import { DashboardPage } from './pages/DashboardPage' 
import { useTheme } from './hooks/useTheme'
import { useAuth } from './hooks/useAuth'

import { AppLayout } from './components/layout/AppLayout'
import { Card } from './components/ui/Card'

import { RegisterPage } from './pages/RegisterPage'
import { LoginPage } from './pages/LoginPage'
import { UploadPage } from './pages/UploadPage'

import './App.css'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card padding="lg" className="placeholder-page">
      <h1>{title}</h1>
      <p>Страница находится в разработке</p>
    </Card>
  )
}


function DocumentPage({
  token,
  onUnauthorized,
}: {
  token: string
  onUnauthorized: () => void
}) {
  const { id } = useParams()

  if (!id) {
    return <Navigate to="/documents" replace />
  }

  return (
    <DocumentDetailPage
      key={id}
      id={id}
      token={token}
      onUnauthorized={onUnauthorized}
    />
  )
}


function App() {
  const { theme, setTheme } = useTheme()
  const auth = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <AppLayout
              theme={theme}
              onThemeChange={setTheme}
              user={auth.user}
              onLogout={auth.logout}
            />
          }
        >
          <Route
            path="login"
            element={
              auth.isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <LoginPage auth={auth} />
              )
            }
          />

          <Route
            path="register"
            element={
              auth.isRestoring ? (
                <PlaceholderPage title="Восстанавливаем сессию..." />
              ) : auth.isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <RegisterPage />
              )
            }
          />

          <Route
            element={
              auth.isRestoring ? (
                <PlaceholderPage title="Восстанавливаем сессию..." />
              ) : auth.isAuthenticated ? (
                <Outlet />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          >
            
<Route
  index
  element={
    auth.token ? (
      <DashboardPage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


            
<Route
  path="documents"
  element={
    auth.token ? (
      <DocumentsPage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


            
<Route
  path="documents/:id"
  element={
    auth.token ? (
      <DocumentPage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


            <Route
              path="upload"
              element={
                auth.token ? (
                  <UploadPage
                    token={auth.token}
                    onUnauthorized={auth.logout}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            
<Route
  path="compare"
  element={
    auth.token ? (
      <ComparePage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


            
<Route
  path="search"
  element={
    auth.token ? (
      <SearchPage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>


            <Route
              path="settings"
              element={<PlaceholderPage title="Настройки" />}
            />
          </Route>

          <Route
            path="*"
            element={<PlaceholderPage title="Страница не найдена" />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
