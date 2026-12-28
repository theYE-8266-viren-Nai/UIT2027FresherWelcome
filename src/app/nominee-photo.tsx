"use client";

import Image from "next/image";
import { UserRound } from "lucide-react";
import { useState } from "react";

export function NomineePhoto({ src, alt, className, sizes, priority }: {
  src?: string;
  alt: string;
  className: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failedSource, setFailedSource] = useState<string>();

  return (
    <div className={`nominee-photo ${className}`}>
      {src && src !== failedSource ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} onError={() => setFailedSource(src)} />
      ) : (
        <UserRound size={24} strokeWidth={1.5} aria-hidden="true" />
      )}
    </div>
  );
}
