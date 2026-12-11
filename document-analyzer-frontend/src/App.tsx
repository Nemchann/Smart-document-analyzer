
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

import './App.css'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card padding="lg" className="placeholder-page">
      <h1>{title}</h1>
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
          {/* Авторизация */}

          <Route
            path="login"
            element={
              auth.isRestoring ? (
                <PlaceholderPage
                  title="Восстанавливаем сессию..."
                />
              ) : auth.isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <LoginPage auth={auth} />
              )
            }
          />

          {/* Регистрация */}

          <Route
            path="register"
            element={
              auth.isRestoring ? (
                <PlaceholderPage
                  title="Восстанавливаем сессию..."
                />
              ) : auth.isAuthenticated ? (
                <Navigate to="/" replace />
              ) : (
                <RegisterPage />
              )
            }
          />

          {/* Защищённые маршруты */}

          <Route
            element={
              auth.isRestoring ? (
                <PlaceholderPage
                  title="Восстанавливаем сессию..."
                />
              ) : auth.isAuthenticated ? (
                <Outlet />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          >
            {/* Главная страница */}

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

            {/* Реестр документов */}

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

            {/* Карточка документа */}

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

            {/* Загрузка документов */}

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

            {/* Сравнение документов */}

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

            {/* Интеллектуальный поиск */}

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

            {/* Настройки пользователя */}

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
          </Route>

          {/* Несуществующие страницы */}

          <Route
            path="*"
            element={
              <PlaceholderPage
                title="Страница не найдена"
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
