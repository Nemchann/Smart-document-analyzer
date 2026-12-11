
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useParams,
} from 'react-router'

import { useTheme } from './hooks/useTheme'
import { useAuth } from './hooks/useAuth'

import { AppLayout } from './components/layout/AppLayout'
import { AuthLayout } from './components/layout/AuthLayout'
import { ScrollToTop } from './components/layout/ScrollToTop'

import { Card } from './components/ui/Card'

import { RegisterPage } from './pages/RegisterPage'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { UploadPage } from './pages/UploadPage'
import { DocumentsPage } from './pages/DocumentsPage'
import { DocumentDetailPage } from './pages/DocumentDetailPage'
import { SearchPage } from './pages/SearchPage'
import { ComparePage } from './pages/ComparePage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

import './App.css'

function SessionLoading() {
  return (
    <Card padding="lg" className="placeholder-page">
      <h1>Восстанавливаем сессию...</h1>
    </Card>
  )
}

interface DocumentPageProps {
  token: string
  onUnauthorized: () => void
}

function DocumentPage({
  token,
  onUnauthorized,
}: DocumentPageProps) {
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
      <ScrollToTop />

      <Routes>
        {/* Публичная часть приложения */}

        <Route
          element={
            <AuthLayout
              theme={theme}
              onThemeChange={setTheme}
            />
          }
        >
          <Route
            path="login"
            element={
              auth.isRestoring ? (
                <SessionLoading />
              ) : auth.isAuthenticated ? (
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
                <SessionLoading />
              ) : auth.isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <RegisterPage />
              )
            }
          />
        </Route>

        {/* Проверка авторизации */}

        <Route
          element={
            auth.isRestoring ? (
              <div className="auth-layout">
                <div />

                <main className="auth-layout-main">
                  <SessionLoading />
                </main>
              </div>
            ) : auth.isAuthenticated ? (
              <Outlet />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          {/* Защищённое рабочее пространство */}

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
              element={
                auth.user ? (
                  <SettingsPage
                    user={auth.user}
                    theme={theme}
                    onThemeChange={setTheme}
                    onLogout={auth.logout}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />

            <Route
              path="*"
              element={<NotFoundPage />}
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
