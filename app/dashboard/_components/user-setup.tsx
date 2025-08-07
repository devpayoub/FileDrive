'use client'

import { useUser } from '@clerk/nextjs'
import { useMutation } from 'convex/react'
import { api } from '@/convex/_generated/api'
import { useEffect } from 'react'

export function UserSetup() {
  const { user, isLoaded } = useUser()
  const createCurrentUser = useMutation(api.users.createCurrentUser)

  useEffect(() => {
    if (isLoaded && user) {
      // Create user in Convex database if they don't exist
      createCurrentUser().catch(console.error)
    }
  }, [isLoaded, user, createCurrentUser])

  return null // This component doesn't render anything
} 