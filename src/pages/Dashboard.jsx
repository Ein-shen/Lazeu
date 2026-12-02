import { useState, useEffect } from 'react'
import { Outlet } from "react-router-dom"
import Sidebar from "../components/Sidebar"

import Popup from "../components/Popup"
import { supabase } from "../supabaseClient"
import { Navbar } from '../components/Navbar'

const Dashboard = ({ session }) => {
  const [hasProfile, setHasProfile] = useState(true)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    if (session?.user) {
      checkProfile(session.user.id)
    }
  }, [session])

  const checkProfile = async (userId) => {
    const cached = localStorage.getItem(`hasProfile_${userId}`)
    if (cached && cached !== 'undefined') {
      try {
        setHasProfile(JSON.parse(cached))
      } catch {
        localStorage.removeItem(`hasProfile_${userId}`)
      }
    }

    const { data } = await supabase
      .from('profiles')
      .select('fullname, username')
      .eq('id', userId)
      .single()

    const complete = !!(data?.fullname && data?.username)

    setProfile(data)
    setHasProfile(complete)
    localStorage.setItem(`hasProfile_${userId}`, JSON.stringify(complete))
  }

  return (
     <div className="h-screen div-theme overflow-hidden pt-20 animate-fade-in animation-delay-100">
        <Navbar />
        <Sidebar />

        <div className="md:ml-64 h-full flex flex-col overflow-y-auto">
          <Outlet />
        </div>
  {/* Popup stays the same */}

        {session?.user && !hasProfile && (
          <Popup
            user={session.user}
            profile={profile}
            onComplete={() => {
              setHasProfile(true)
              localStorage.setItem(`hasProfile_${session.user.id}`, JSON.stringify(true))
            }}
            onCancel={() => setHasProfile(true)}
          />
        )}
      </div>
  )
}

export default Dashboard