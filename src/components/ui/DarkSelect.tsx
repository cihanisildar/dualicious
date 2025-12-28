'use client'

import * as React from "react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface DarkSelectProps {
  value: string
  onValueChange: (value: string) => void
  placeholder?: string
  className?: string
  children: React.ReactNode
}

export function DarkSelect({
  value,
  onValueChange,
  placeholder,
  className,
  children,
}: DarkSelectProps) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        className={cn(
          "h-[48px] px-4 py-3 bg-black/40 backdrop-blur-sm border border-gray-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400/30 hover:border-orange-400/30 transition-all duration-200 cursor-pointer",
          // Ensure selected value text is white, placeholder is gray
          "[&>span]:!text-white [&>span[data-placeholder]]:!text-gray-400",
          className
        )}
        style={{ color: 'white' }}
      >
        <SelectValue 
          placeholder={placeholder}
          className="text-white"
        />
      </SelectTrigger>
      <SelectContent className="bg-black/95 backdrop-blur-sm border border-gray-800 text-white">
        {children}
      </SelectContent>
    </Select>
  )
}

interface DarkSelectItemProps {
  value: string
  children: React.ReactNode
  className?: string
}

export function DarkSelectItem({ value, children, className }: DarkSelectItemProps) {
  return (
    <SelectItem
      value={value}
      className={cn(
        "text-white hover:bg-orange-400/20 focus:bg-orange-400/20 cursor-pointer",
        className
      )}
    >
      {children}
    </SelectItem>
  )
}

