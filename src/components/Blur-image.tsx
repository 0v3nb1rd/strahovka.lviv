'use client'

import Image, { ImageProps } from 'next/image'
import { useState } from 'react'

export default function BlurImage(props: ImageProps) {
  const [loading, setLoading] = useState(true)
  // The src that failed to load; a new `props.src` is tried again automatically.
  const [failedSrc, setFailedSrc] = useState<ImageProps['src'] | null>(null)
  const src = failedSrc === props.src ? `https://avatar.vercel.sh/${props.alt}` : props.src

  return (
    <Image
      {...props}
      src={src}
      alt={props.alt}
      className={`${props.className} ${loading ? 'blur-[2px]' : 'blur-0'}`}
      onLoad={async () => {
        setLoading(false)
      }}
      onError={() => {
        setFailedSrc(props.src) // if the image fails to load, use the default avatar
      }}
    />
  )
}
