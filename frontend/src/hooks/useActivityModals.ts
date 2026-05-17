import { useState } from 'react'
import type { Activity } from '@/types'

export function useActivityModals(onReload: () => void) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)
  const [editingActivity, setEditingActivity] = useState<Activity | undefined>(undefined)
  const [showFormModal, setShowFormModal] = useState(false)

  function openActivity(activity: Activity) {
    setSelectedActivity(activity)
  }

  function handleEditActivity(activity: Activity) {
    setSelectedActivity(null)
    setEditingActivity(activity)
    setShowFormModal(true)
  }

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

  function handleFormDelete() {
    setShowFormModal(false)
    setEditingActivity(undefined)
    onReload()
  }

  return {
    selectedActivity,
    setSelectedActivity,
    editingActivity,
    showFormModal,
    openActivity,
    handleEditActivity,
    handleCreateActivity,
    handleFormSuccess,
    handleFormClose,
    handleFormDelete
  }
}
