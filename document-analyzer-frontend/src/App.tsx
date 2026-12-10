
import {
  BrowserRouter,
  Routes,
  Route,
  useParams,
} from 'react-router'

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
          <Route path="upload" element={<PlaceholderPage title="Загрузка" />} />
          <Route path="compare" element={<PlaceholderPage title="Сравнение" />} />
          <Route path="search" element={<PlaceholderPage title="Поиск" />} />
          <Route path="settings" element={<PlaceholderPage title="Настройки" />} />
          <Route path="login" element={<PlaceholderPage title="Вход" />} />
          <Route path="register" element={<PlaceholderPage title="Регистрация" />} />
          <Route path="*" element={<PlaceholderPage title="Страница не найдена" />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
