import { useState, useEffect } from 'react'
import { ProLayout } from '@ant-design/pro-layout'
import { ConfigProvider, Button } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import {
  DashboardOutlined,
  FileTextOutlined,
  DollarOutlined,
  SafetyOutlined,
  RobotOutlined,
  QuestionCircleOutlined,
  SwapOutlined,
} from '@ant-design/icons'
import Dashboard from './pages/Dashboard'
import InvoicePage from './pages/InvoicePage'
import FinancePage from './pages/FinancePage'
import ContractsPage from './pages/ContractsPage'
import AIBotPage from './pages/AIBotPage'
import Welcome from './pages/Welcome'
import OnboardingTour, { ONBOARDING_KEY } from './components/OnboardingTour'
import FAB from './components/FAB'

const theme = {
  token: {
    colorPrimary: '#4c6ef5',
    colorInfo: '#4c6ef5',
    colorSuccess: '#059669',
    colorWarning: '#f59e0b',
    colorError: '#e11d48',
    colorTextBase: '#1c1917',
    colorBgBase: '#fafaf9',
    colorBgContainer: '#ffffff',
    colorBorder: '#e7e5e4',
    colorBorderSecondary: '#f5f5f4',
    borderRadius: 6,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    fontSize: 14,
    lineHeight: 1.6,
    controlHeight: 36,
    paddingContentHorizontal: 16,
  },
  components: {
    Button: {
      borderRadius: 8,
      borderRadiusLG: 8,
      borderRadiusSM: 4,
      controlHeight: 36,
      paddingInline: 16,
    },
    Input: {
      borderRadius: 4,
      borderRadiusLG: 4,
      borderRadiusSM: 4,
      controlHeight: 36,
    },
    Card: {
      borderRadiusLG: 6,
      paddingLG: 20,
    },
    Table: {
      borderRadius: 0,
      borderRadiusLG: 0,
      headerBg: '#f5f5f4',
      headerColor: '#44403c',
      rowHoverBg: '#f0f5ff',
    },
    Tag: {
      borderRadiusSM: 9999,
      defaultBg: '#f5f5f4',
      defaultColor: '#44403c',
    },
    Modal: {
      borderRadiusLG: 10,
      titleFontSize: 18,
    },
    Menu: {
      itemBorderRadius: 6,
      itemSelectedBg: '#f0f5ff',
      itemSelectedColor: '#4263eb',
      itemHoverColor: '#4c6ef5',
    },
  },
}

const menuData = [
  {
    path: '/dashboard',
    name: '仪表盘',
    icon: <DashboardOutlined />,
  },
  {
    path: '/invoice',
    name: '发票',
    icon: <FileTextOutlined />,
  },
  {
    path: '/finance',
    name: '财务',
    icon: <DollarOutlined />,
  },
  {
    path: '/contracts',
    name: '合同',
    icon: <SafetyOutlined />,
  },
  {
    path: '/bot',
    name: 'AI 助手',
    icon: <RobotOutlined />,
  },
]

const pageMap: Record<string, React.ReactNode> = {
  '/dashboard': <Dashboard />,
  '/invoice': <InvoicePage />,
  '/finance': <FinancePage />,
  '/contracts': <ContractsPage />,
  '/bot': <AIBotPage />,
}

const fabActions = (navigate: (path: string) => void) => [
  {
    key: 'invoice',
    label: 'Upload Invoice',
    icon: <FileTextOutlined />,
    shortcut: 'Ctrl+I',
    onClick: () => navigate('/invoice'),
  },
  {
    key: 'reconcile',
    label: 'Reconcile',
    icon: <SwapOutlined />,
    shortcut: 'Ctrl+R',
    onClick: () => navigate('/finance'),
  },
  {
    key: 'contract',
    label: 'Contract Review',
    icon: <SafetyOutlined />,
    shortcut: 'Ctrl+C',
    onClick: () => navigate('/contracts'),
  },
  {
    key: 'ask',
    label: 'Ask AI',
    icon: <RobotOutlined />,
    shortcut: 'Ctrl+A',
    onClick: () => navigate('/bot'),
  },
]

function App() {
  const [pathname, setPathname] = useState('/')
  const [tourOpen, setTourOpen] = useState(false)

  useEffect(() => {
    const hasOnboarded = localStorage.getItem(ONBOARDING_KEY)
    if (!hasOnboarded && pathname === '/dashboard') {
      setTourOpen(true)
    }
  }, [pathname])

  const handleNavigate = (path: string) => {
    setPathname(path)
  }

  if (pathname === '/') {
    return (
      <ConfigProvider locale={zhCN} theme={theme}>
        <Welcome onStart={() => handleNavigate('/dashboard')} />
      </ConfigProvider>
    )
  }

  return (
    <ConfigProvider locale={zhCN} theme={theme}>
      <OnboardingTour
        open={tourOpen}
        onClose={() => setTourOpen(false)}
      />
      <ProLayout
        title="AI Finance Ops"
        logo={null}
        location={{ pathname }}
        route={{ routes: menuData }}
        menuItemRender={(item, dom) => (
          <a onClick={() => {
            handleNavigate(item.path || '/dashboard')
          }}>{dom}</a>
        )}
        style={{ minHeight: '100vh' }}
        siderWidth={220}
        actionsRender={() => [
          <Button
            key="help"
            type="text"
            icon={<QuestionCircleOutlined style={{ fontSize: 16, color: 'var(--neutral-400)' }} />}
            onClick={() => setTourOpen(true)}
            style={{ marginRight: 8 }}
          />,
        ]}
      >
        <div style={{ padding: 24 }}>{pageMap[pathname] || <Dashboard />}</div>
      </ProLayout>
      <FAB actions={fabActions(handleNavigate)} />
    </ConfigProvider>
  )
}

export default App
