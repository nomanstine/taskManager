"use client";

import { Dialog as Primitive } from "radix-ui";
import type { ReactNode } from "react";

type Props = { title: string; onClose: () => void; children: ReactNode };

/** Mounted only while open, so its form state starts fresh each time. */
export function Dialog({ title, onClose, children }: Props) {
  return (
    <Primitive.Root open onOpenChange={(open) => !open && onClose()}>
      <Primitive.Portal>
        <Primitive.Overlay className="backdrop" />
        <Primitive.Content className="dialog" aria-describedby={undefined}>
          <Primitive.Title className="text-title">{title}</Primitive.Title>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
