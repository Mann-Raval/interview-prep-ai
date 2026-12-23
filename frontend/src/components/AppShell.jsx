import React from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { AmbientBackground } from './AmbientBackground'
import { SmoothScroll } from './SmoothScroll'

export function AppShell() {
  return (
    <div className="relative isolate min-h-screen flex flex-col text-text-primary">
      <AmbientBackground />
      <SmoothScroll />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
