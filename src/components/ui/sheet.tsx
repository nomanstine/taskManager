"use client";

import { Dialog as Primitive } from "radix-ui";
import type { ReactNode } from "react";

type Props = { title: string; actions?: ReactNode; onClose: () => void; children: ReactNode };

/** Side panel. Closing blurs the focused field first, so an edit in progress is saved. */
export function Sheet({ title, actions, onClose, children }: Props) {
  const close = () => {
    (document.activeElement as HTMLElement | null)?.blur();
    onClose();
  };
  return (
    <Primitive.Root open onOpenChange={(open) => !open && close()}>
      <Primitive.Portal>
        <Primitive.Overlay className="backdrop" />
        <Primitive.Content
          className="sheet"
          aria-describedby={undefined}
          // a field marked data-escape handles Escape itself
          onEscapeKeyDown={(event) => (event.target as HTMLElement).dataset.escape && event.preventDefault()}
        >
          <div className="actions">
            <Primitive.Title className="text-caption">{title}</Primitive.Title>
            <span className="spacer" />
            {actions}
          </div>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
