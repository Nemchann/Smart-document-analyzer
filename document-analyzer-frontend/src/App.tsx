import { Sun, Moon, Monitor } from 'lucide-react'
import { useTheme, type Theme } from './hooks/useTheme'
import { Button } from './components/ui/Button'
import { Input } from './components/ui/Input'
import { Badge } from './components/ui/Badge'
import { Card } from './components/ui/Card'
import './App.css'

const themeOptions = [
  { value: 'light', label: 'Светлая', icon: Sun },
  { value: 'dark', label: 'Тёмная', icon: Moon },
  { value: 'system', label: 'Системная', icon: Monitor },
] satisfies {
  value: Theme
  label: string
  icon: typeof Sun
}[]

function App() {
  const { theme, setTheme } = useTheme()

  return (
    <main className="app">
      <h1>SmartDoc</h1>

      <p>
        Система распознавания и анализа автомобильных документов
      </p>

      <div
        className="theme-switcher"
        role="group"
        aria-label="Тема оформления"
      >
        {themeOptions.map((option) => (
          <Button
            key={option.value}
            variant={theme === option.value ? 'primary' : 'ghost'}
            size="sm"
            aria-pressed={theme === option.value}
            onClick={() => setTheme(option.value)}
          >
            <option.icon size={16} strokeWidth={1.8} aria-hidden="true" />
{option.label}
          </Button>
        ))}
      </div>

      <Card className="input-demo" padding="lg">
        <Input
          label="Электронная почта"
          type="email"
          placeholder="name@example.com"
        />

        <Input
          label="Пароль"
          type="password"
          defaultValue="123"
          error="Пароль должен содержать не менее 8 символов"
        />

        <Input
          label="Идентификатор документа"
          defaultValue="DOC-0001"
          disabled
        />
      </Card>

      <div className="badge-demo">
        <Badge variant="success">Распознан</Badge>
        <Badge variant="info">Обработка</Badge>
        <Badge variant="warning">Требует проверки</Badge>
        <Badge variant="danger">Ошибка</Badge>
        <Badge variant="neutral">В очереди</Badge>
      </div>
    </main>
  )
}

export default App
