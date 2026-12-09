"use client"

import React, { useState, useEffect } from "react"

import { Dock, DockIcon } from "@/components/ui/dock"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import Link from "next/link"
import { Briefcase, FolderKanban, Home, Mail, User } from "lucide-react"
import { useWebHaptics } from "web-haptics/react"
import { motion } from "motion/react"

const navItems = [
  { href: "#home", icon: Home, label: "Home" },
  { href: "#about", icon: User, label: "About" },
  { href: "#projects", icon: FolderKanban, label: "Projects" },
  { href: "#experience", icon: Briefcase, label: "Experience" },
  { href: "#contact", icon: Mail, label: "Contact" },
]

export function DockDemo() {
  const { trigger } = useWebHaptics()
  const [dockOpacity, setDockOpacity] = useState(1)

  const triggerNavHaptic = () => {
    if (typeof window === "undefined" || !window.matchMedia("(pointer: coarse)").matches) {
      return
    }

    trigger([{ duration: 25 }], { intensity: 0.7 })
  }

  // Fade the dock out as the footer approaches. Reads layout at most once per
  // frame, and only re-renders when the clamped opacity actually changes
  // (it stays at 1 for most of the page).
  useEffect(() => {
    let rafId = 0
    const update = () => {
      rafId = 0
      const footer = document.querySelector("footer")
      if (footer) {
        const footerTop = footer.getBoundingClientRect().top
        const viewportHeight = window.innerHeight
        const distanceToFooter = footerTop - viewportHeight
        setDockOpacity(Math.max(0, Math.min(1, distanceToFooter / 200)))
      }
    }
    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    update() // Initial calculation
    return () => {
      window.removeEventListener("scroll", handleScroll)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <motion.div 
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2"
      animate={{ opacity: dockOpacity }}
    >
      <Dock
        direction="middle"
        iconSize={36}
        iconMagnification={52}
        iconDistance={120}
        className="border border-border/60 bg-background/70 dark:bg-background/80"
      >
        {navItems.map(({ href, icon: Icon, label }) => (
          <DockIcon key={href}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={href}
                  aria-label={label}
                  onClick={triggerNavHaptic}
                  className="group flex items-center justify-center rounded-full p-2 transition-colors hover:bg-muted text-foreground"
                >
                  <Icon className="size-4" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={14} className="bg-popover text-popover-foreground">
                {label}
              </TooltipContent>
            </Tooltip>
          </DockIcon>
        ))}
      </Dock>
    </motion.div>
  )
}
