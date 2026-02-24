<script setup>
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarProvider
} from '@/components/ui/sidebar'
import {
  ChevronRight,
  EllipsisVertical,
  User,
  Plus,
  CircleDashed,
  List,
  AtSign
} from 'lucide-vue-next'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { permissions } from '@/constants/permissions'
import { useStorage } from '@vueuse/core'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/stores/user'
import { useConversationStore } from '@/stores/conversation'

defineProps({
  userTeams: { type: Array, default: () => [] },
  userViews: { type: Array, default: () => [] },
  sharedViews: { type: Array, default: () => [] }
})
const userStore = useUserStore()
const conversationStore = useConversationStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const emit = defineEmits(['createView', 'editView', 'deleteView', 'createConversation'])

const isActiveParent = (parentHref) => {
  return route.path.startsWith(parentHref)
}

const isInboxRoute = (path) => {
  return path.startsWith('/inboxes')
}

const openCreateViewDialog = () => {
  emit('createView')
}

const editView = (view) => {
  emit('editView', view)
}

const openDeleteConfirmation = (view) => {
  viewToDelete.value = view
  isDeleteOpen.value = true
}

const handleDeleteView = () => {
  if (viewToDelete.value) {
    emit('deleteView', viewToDelete.value)
    isDeleteOpen.value = false
    viewToDelete.value = null
  }
}

// Navigation methods with conversation retention
const navigateToInbox = (type) => {
  if (conversationStore.hasConversationOpen && conversationStore.conversation.data?.uuid) {
    router.push({
      name: 'inbox-conversation',
      params: {
        type,
        uuid: conversationStore.conversation.data.uuid
      }
    })
  } else {
    router.push({
      name: 'inbox',
      params: { type }
    })
  }
}

const navigateToTeamInbox = (teamID) => {
  if (conversationStore.hasConversationOpen && conversationStore.conversation.data?.uuid) {
    router.push({
      name: 'team-inbox-conversation',
      params: {
        teamID,
        uuid: conversationStore.conversation.data.uuid
      }
    })
  } else {
    router.push({
      name: 'team-inbox',
      params: { teamID }
    })
  }
}

const navigateToViewInbox = (viewID) => {
  if (conversationStore.hasConversationOpen && conversationStore.conversation.data?.uuid) {
    router.push({
      name: 'view-inbox-conversation',
      params: {
        viewID,
        uuid: conversationStore.conversation.data.uuid
      }
    })
  } else {
    router.push({
      name: 'view-inbox',
      params: { viewID }
    })
  }
}

// Sidebar open state in local storage
const sidebarOpen = useStorage('mainSidebarOpen', true)
const teamInboxOpen = useStorage('teamInboxOpen', true)
const viewInboxOpen = useStorage('viewInboxOpen', true)
const sharedViewInboxOpen = useStorage('sharedViewInboxOpen', true)

// Track which view is being hovered for ellipsis menu visibility
const hoveredViewId = ref(null)

// Track delete confirmation dialog state
const isDeleteOpen = ref(false)
const viewToDelete = ref(null)
</script>

<template>
  <SidebarProvider
    style="--sidebar-width: 14rem"
    :default-open="sidebarOpen"
    v-on:update:open="sidebarOpen = $event"
  >
    <!-- Reports sidebar -->
    <template v-if="route.path && isInboxRoute(route.path)">
      <Sidebar collapsible="offcanvas" class="sidebar-secondary">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <div class="flex items-center justify-between w-full px-1">
                <div class="font-semibold text-xl">
                  <span>{{ t('globals.terms.inbox') }}</span>
                </div>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#" @click="emit('createConversation')">
                    <Plus />
                    <span
                      >{{
                        t('globals.messages.new', {
                          name: t('globals.terms.conversation').toLowerCase()
                        })
                      }}
                    </span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild :isActive="isActiveParent('/inboxes/assigned')">
                  <router-link :to="{ name: 'inbox', params: { type: 'assigned' } }">
                    <User />
                    <span>{{ t('globals.terms.myInbox') }}</span>
                  </router-link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild :isActive="isActiveParent('/inboxes/mentioned')">
                  <a href="#" @click.prevent="navigateToInbox('mentioned')">
                    <AtSign />
                    <span>
                      {{ t('globals.terms.mention', 2) }}
                    </span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild :isActive="isActiveParent('/inboxes/unassigned')">
                  <router-link :to="{ name: 'inbox', params: { type: 'unassigned' } }">
                    <CircleDashed />
                    <span>
                      {{ t('globals.terms.unassigned') }}
                    </span>
                  </router-link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild :isActive="isActiveParent('/inboxes/all')">
                  <router-link :to="{ name: 'inbox', params: { type: 'all' } }">
                    <List />
                    <span>
                      {{ t('globals.messages.all') }}
                    </span>
                  </router-link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <!-- Team Inboxes -->
              <Collapsible
                defaultOpen
                class="group/collapsible"
                v-if="userTeams.length"
                v-model:open="teamInboxOpen"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger as-child>
                    <SidebarMenuButton asChild>
                      <router-link to="#">
                        <!-- <Users /> -->
                        <span>
                          {{ t('globals.terms.teamInbox', 2) }}
                        </span>
                        <ChevronRight
                          class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                        />
                      </router-link>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub v-for="team in userTeams" :key="team.id">
                      <SidebarMenuSubItem>
                        <SidebarMenuButton
                          size="sm"
                          :is-active="route.params.teamID == team.id"
                          asChild
                        >
                          <router-link :to="{ name: 'team-inbox', params: { teamID: team.id } }">
                            {{ team.emoji }}<span>{{ team.name }}</span>
                          </router-link>
                        </SidebarMenuButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              <!-- Views -->
              <Collapsible class="group/collapsible" defaultOpen v-model:open="viewInboxOpen" v-if="userStore.can(permissions.VIEW_MANAGE)">
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton asChild>
                      <router-link to="#" class="group/item !p-2">
                        <!-- <SlidersHorizontal /> -->
                        <span>
                          {{ t('globals.terms.view', 2) }}
                        </span>
                        <div>
                          <Plus
                            size="18"
                            @click.stop="openCreateViewDialog"
                            class="rounded cursor-pointer opacity-0 transition-all duration-200 group-hover/item:opacity-100 hover:bg-gray-200 hover:shadow-sm text-gray-600 hover:text-gray-800 transform hover:scale-105 active:scale-100 p-1"
                          />
                        </div>
                        <ChevronRight
                          class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                          v-if="userViews.length"
                        />
                      </router-link>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub v-for="view in userViews" :key="view.id">
                      <SidebarMenuSubItem
                        @mouseenter="hoveredViewId = view.id"
                        @mouseleave="hoveredViewId = null"
                      >
                        <SidebarMenuButton
                          size="sm"
                          :isActive="route.params.viewID == view.id"
                          asChild
                        >
                          <router-link :to="{ name: 'view-inbox', params: { viewID: view.id } }">
                            <span class="break-words w-32 truncate" :title="view.name">{{ view.name }}</span>
                            <SidebarMenuAction
                              @click.stop
                              :class="[
                                'mr-3',
                                'md:opacity-0',
                                'data-[state=open]:opacity-100',
                                { 'md:opacity-100': hoveredViewId === view.id }
                              ]"
                            >
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild @click.prevent>
                                  <EllipsisVertical />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem @click="() => editView(view)">
                                    <span>{{ t('globals.messages.edit') }}</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem @click="() => openDeleteConfirmation(view)">
                                    <span>{{ t('globals.messages.delete') }}</span>
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </SidebarMenuAction>
                          </router-link>
                        </SidebarMenuButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              <!-- Shared Views -->
              <Collapsible
                class="group/collapsible"
                defaultOpen
                v-model:open="sharedViewInboxOpen"
                v-if="sharedViews.length"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton asChild>
                      <router-link to="#" class="group/item !p-2">
                        <span>
                          {{ t('globals.terms.sharedView', 2) }}
                        </span>
                        <ChevronRight
                          class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                        />
                      </router-link>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub v-for="view in sharedViews" :key="view.id">
                      <SidebarMenuSubItem>
                        <SidebarMenuButton
                          size="sm"
                          :isActive="route.params.viewID == view.id"
                          asChild
                        >
                          <router-link :to="{ name: 'view-inbox', params: { viewID: view.id } }">
                            <span class="break-words w-32 truncate" :title="view.name">{{
                              view.name
                            }}</span>
                          </router-link>
                        </SidebarMenuButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
    </template>

    <!-- Main Content Area -->
    <SidebarInset class="bg-canvas !min-h-0 !h-full">
      <slot></slot>
    </SidebarInset>
  </SidebarProvider>

  <!-- View Delete Confirmation Dialog -->
  <AlertDialog v-model:open="isDeleteOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t('globals.messages.areYouAbsolutelySure') }}</AlertDialogTitle>
        <AlertDialogDescription>
          {{ t('globals.messages.deletionConfirmation', { name: t('globals.terms.view') }) }}
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t('globals.messages.cancel') }}</AlertDialogCancel>
        <AlertDialogAction @click="handleDeleteView">
          {{ t('globals.messages.delete') }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<style scoped>
:deep(.sidebar-secondary) {
  @apply border rounded-lg overflow-hidden;
  top: 0.40rem !important;
  bottom: 0.35rem !important;
  height: auto !important;
}

/* Override SidebarProvider height */
:deep(.group\/sidebar-wrapper) {
  min-height: auto !important;
  height: 100%;
}

</style>
