import { createRouter, createWebHistory } from 'vue-router'
import App from '@/App.vue'
import OuterApp from '@/OuterApp.vue'
import InboxLayout from '@/layouts/inbox/InboxLayout.vue'
import { useAppSettingsStore } from '@/stores/appSettings'

const routes = [
  {
    path: '/',
    component: OuterApp,
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/views/auth/UserLoginView.vue'),
        meta: { title: 'Login' }
      },
      {
        path: 'reset-password',
        name: 'reset-password',
        component: () => import('@/views/auth/ResetPasswordView.vue'),
        meta: { title: 'Reset Password' }
      },
      {
        path: 'set-password',
        name: 'set-password',
        component: () => import('@/views/auth/SetPasswordView.vue'),
        meta: { title: 'Set Password' }
      }
    ]
  },
  {
    path: '/',
    component: App,
    children: [
      {
        path: 'inboxes/search',
        name: 'search',
        component: () => import('@/views/search/SearchView.vue'),
        meta: { title: 'Search', hidePageHeader: true }
      },
      {
        path: '/inboxes/teams/:teamID',
        name: 'teams',
        props: true,
        component: InboxLayout,
        meta: { title: 'Team inbox', hidePageHeader: true },
        children: [
          {
            path: '',
            name: 'team-inbox',
            component: () => import('@/views/inbox/InboxView.vue'),
            meta: { title: 'Team inbox' },
            children: [
              {
                path: 'conversation/:uuid',
                name: 'team-inbox-conversation',
                component: () => import('@/views/conversation/ConversationDetailView.vue'),
                props: true,
                meta: { title: 'Team inbox', hidePageHeader: true }
              }
            ]
          }
        ]
      },
      {
        path: '/inboxes/views/:viewID',
        name: 'views',
        props: true,
        component: InboxLayout,
        meta: { title: 'View inbox', hidePageHeader: true },
        children: [
          {
            path: '',
            name: 'view-inbox',
            component: () => import('@/views/inbox/InboxView.vue'),
            meta: { title: 'View inbox' },
            children: [
              {
                path: 'conversation/:uuid',
                name: 'view-inbox-conversation',
                component: () => import('@/views/conversation/ConversationDetailView.vue'),
                props: true,
                meta: { title: 'View inbox', hidePageHeader: true }
              }
            ]
          }
        ]
      },
      {
        path: '/inboxes/:type(assigned|unassigned|all|mentioned)?',
        name: 'inboxes',
        redirect: '/inboxes/assigned',
        component: InboxLayout,
        props: true,
        meta: { title: 'Inbox', hidePageHeader: true },
        children: [
          {
            path: '',
            name: 'inbox',
            component: () => import('@/views/inbox/InboxView.vue'),
            meta: {
              title: 'Inbox',
              type: (route) => {
                if (route.params.type === 'assigned') return 'My inbox'
                if (route.params.type === 'mentioned') return 'Mentions'
                return route.params.type
              }
            },
            children: [
              {
                path: 'conversation/:uuid',
                name: 'inbox-conversation',
                component: () => import('@/views/conversation/ConversationDetailView.vue'),
                props: true,
                meta: {
                  title: 'Inbox',
                  type: (route) => {
                    if (route.params.type === 'assigned') return 'My inbox'
                    if (route.params.type === 'mentioned') return 'Mentions'
                    return route.params.type
                  },
                  hidePageHeader: true
                }
              }
            ]
          }
        ]
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: () => {
      return '/inboxes/assigned'
    }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: routes
})

router.beforeEach((to, from, next) => {
  const appSettingsStore = useAppSettingsStore()
  const siteName = appSettingsStore.settings?.['app.site_name'] || 'Libredesk'
  const pageTitle = to.meta?.title || ''
  document.title = `${pageTitle} - ${siteName}`
  next()
})

export default router
