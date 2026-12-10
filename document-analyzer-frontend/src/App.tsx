
import {
  BrowserRouter,
  Routes,
  Route,
  useParams,
  Navigate,
} from 'react-router'

import { UploadPage } from './pages/UploadPage'
import { useAuth } from './hooks/useAuth'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { useTheme } from './hooks/useTheme'
import { AppLayout } from './components/layout/AppLayout'
import { Card } from './components/ui/Card'
import './App.css'

function PlaceholderPage({ title }: { title: string }) {
  return (
    <Card padding="lg" className="placeholder-page">
      <h1>{title}</h1>
      <p>Страница находится в разработке</p>
    </Card>
  )
}

function DocumentPage() {
  const { id } = useParams()

  return <PlaceholderPage title={`Документ ${id}`} />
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
            />
          }
        >
          <Route index element={<PlaceholderPage title="Обзор" />} />
          <Route path="documents" element={<PlaceholderPage title="Документы" />} />
          <Route path="documents/:id" element={<DocumentPage />} />
          
<Route
  path="upload"
  element={
    auth.isRestoring ? (
      <PlaceholderPage title="Восстанавливаем сессию..." />
    ) : auth.token ? (
      <UploadPage
        token={auth.token}
        onUnauthorized={auth.logout}
      />
    ) : (
      <Navigate to="/login" replace />
    )
  }
/>

          <Route path="compare" element={<PlaceholderPage title="Сравнение" />} />
          <Route path="search" element={<PlaceholderPage title="Поиск" />} />
          <Route path="settings" element={<PlaceholderPage title="Настройки" />} />
          <Route path="login" element={<LoginPage auth={auth} />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="*" element={<PlaceholderPage title="Страница не найдена" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
