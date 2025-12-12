import { useState } from 'react'
import { LayoutDashboard, Brain, Lightbulb, History as HistoryIcon, Droplets, Menu, X } from 'lucide-react'
import { Button } from './components/ui/button'
import Dashboard from './pages/Dashboard'
import AIExplain from './pages/AIExplain'
import AIPlan from './pages/AIPlan'
import History from './pages/History'

type Page = 'dashboard' | 'ai-explain' | 'ai-plan' | 'history'

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const navigation = [
    { id: 'dashboard' as Page, name: 'Dashboard', nameVi: 'Bảng Điều Khiển', icon: LayoutDashboard },
    { id: 'ai-explain' as Page, name: 'AI Explain', nameVi: 'Giải Thích AI', icon: Brain },
    { id: 'ai-plan' as Page, name: 'AI Plan', nameVi: 'Kế Hoạch AI', icon: Lightbulb },
    { id: 'history' as Page, name: 'History', nameVi: 'Lịch Sử', icon: HistoryIcon },
  ]

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'ai-explain':
        return <AIExplain />
      case 'ai-plan':
        return <AIPlan />
      case 'history':
        return <History />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } sticky top-0 h-screen bg-card border-r transition-all duration-300 flex flex-col`}
      >
        {/* Header */}
        <div className="p-4 border-b flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center space-x-2">
              <Droplets className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg">GreenThread</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={!sidebarOpen ? 'mx-auto' : ''}
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>

        {/* Company Info */}
        {sidebarOpen && (
          <div className="p-4 border-b">
            <div className="text-sm font-medium">Textile Wastewater</div>
            <div className="text-xs text-muted-foreground">Monitoring System</div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center ${
                  sidebarOpen ? 'px-3' : 'px-2 justify-center'
                } py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent text-foreground'
                }`}
              >
                <Icon className={`h-5 w-5 ${sidebarOpen ? 'mr-3' : ''} flex-shrink-0`} />
                {sidebarOpen && (
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium">{item.name}</div>
                    <div className="text-xs opacity-80">{item.nameVi}</div>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {/* Footer */}
        {sidebarOpen && (
          <div className="p-4 border-t text-xs text-muted-foreground text-center">
            <div>GreenThread </div>
            <div>Binh Dinh Textile Company</div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Top Bar */}
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-sm font-medium">System Active</span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          {renderPage()}
        </div>
      </main>
    </div>
  )
}

export default App
