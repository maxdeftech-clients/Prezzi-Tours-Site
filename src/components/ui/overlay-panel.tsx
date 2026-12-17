import { type ReactNode } from "react";
import { Content } from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogPortal,
  DialogTitle,
  DialogOverlay,
  DialogClose,
} from "./dialog";
import { Button } from "./button";
import { X } from "lucide-react";

type PanelProps = {
  title: string;
  children: ReactNode;
  variant: "drawer" | "poster" | "document" | "gallery";
  onClose: () => void;
  protectDraft?: boolean;
};
export function OverlayPanel({
  title,
  children,
  variant,
  onClose,
  protectDraft,
}: PanelProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPortal>
        <DialogOverlay />
        <Content
          className={"pt-panel pt-" + variant}
          aria-describedby={undefined}
          onPointerDownOutside={(event) => {
            if (protectDraft) event.preventDefault();
          }}
        >
          <DialogTitle className="sr-only">{title}</DialogTitle>
          {children}
        </Content>
      </DialogPortal>
    </Dialog>
  );
}
export function PanelClose({ label }: { label: string }) {
  return (
    <DialogClose asChild>
      <Button
        type="button"
        aria-label={label}
        variant="ghost"
        size="icon"
        className="pt-close"
      >
        <X />
      </Button>
    </DialogClose>
  );
}
