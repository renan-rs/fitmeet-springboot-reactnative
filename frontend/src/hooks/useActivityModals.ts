import { useState } from 'react'
import type { Activity } from '@/types'

export function useActivityModals(onReload: () => void) {
  const [editingActivity, setEditingActivity] = useState<Activity | undefined>(undefined)
  const [showFormModal, setShowFormModal] = useState(false)

  function handleCreateActivity() {
    setEditingActivity(undefined)
    setShowFormModal(true)
  }

  function handleFormSuccess(_activity: Activity) {
    setShowFormModal(false)
    setEditingActivity(undefined)
    onReload()
  }

  function handleFormClose() {
    setShowFormModal(false)
    setEditingActivity(undefined)
  }

  return {
    editingActivity,
    showFormModal,
    handleCreateActivity,
    handleFormSuccess,
    handleFormClose,
  }
}
