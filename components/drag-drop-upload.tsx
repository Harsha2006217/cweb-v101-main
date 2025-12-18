"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Upload, X, FileImage } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"

interface DragDropUploadProps {
  onFileSelect: (file: File) => void
  currentFile: File | null
  accept?: string
  maxSize?: number
}

export function DragDropUpload({ onFileSelect, currentFile, accept = "image/*", maxSize = 5 }: DragDropUploadProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragging(true)
    } else if (e.type === "dragleave") {
      setIsDragging(false)
    }
  }, [])

  const validateFile = (file: File): boolean => {
    setError(null)

    if (!file.type.startsWith("image/")) {
      setError("Alleen afbeeldingen zijn toegestaan")
      return false
    }

    if (file.size > maxSize * 1024 * 1024) {
      setError(`Bestand is te groot. Maximum ${maxSize}MB`)
      return false
    }

    return true
  }

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const files = Array.from(e.dataTransfer.files)
      if (files.length > 0 && validateFile(files[0])) {
        handleFile(files[0])
      }
    },
    [maxSize],
  )

  const handleFile = (file: File) => {
    onFileSelect(file)

    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0 && validateFile(files[0])) {
      handleFile(files[0])
    }
  }

  const removeFile = () => {
    setPreview(null)
    setError(null)
  }

  return (
    <div className="space-y-2">
      {!preview ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200 ${
            isDragging
              ? "border-pink-500 bg-pink-50"
              : error
                ? "border-red-300 bg-red-50"
                : "border-gray-300 hover:border-pink-400 hover:bg-pink-50/50"
          }`}
        >
          <input
            type="file"
            accept={accept}
            onChange={handleFileInput}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="flex flex-col items-center gap-2">
            <Upload className={`h-12 w-12 ${error ? "text-red-400" : "text-gray-400"}`} />
            <div>
              <p className="text-sm font-medium text-gray-700">Sleep een afbeelding hierheen of klik om te uploaden</p>
              <p className="text-xs text-gray-500 mt-1">PNG, JPG tot {maxSize}MB</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={removeFile}
            className="absolute top-2 right-2 h-8 w-8 p-0 bg-white hover:bg-red-50 hover:text-red-600"
          >
            <X className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-4">
            {preview && (
              <div className="relative w-20 h-20 rounded overflow-hidden bg-white border border-gray-200">
                <Image src={preview || "/placeholder.svg"} alt="Preview" fill className="object-contain" />
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <FileImage className="h-5 w-5 text-pink-500" />
                <p className="text-sm font-medium text-gray-900">{currentFile?.name}</p>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {currentFile && (currentFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}
