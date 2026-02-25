"use client";

import type { Attachment } from "@/lib/data-layer";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

interface AttachmentBadgeProps {
  attachment: Attachment;
}

export function AttachmentBadge({ attachment }: AttachmentBadgeProps) {
  if (attachment.type === "tip") {
    return (
      <Badge variant="tip" className="gap-1 text-xs">
        <span>💰</span>
        Tip {formatCurrency(attachment.amount)}
      </Badge>
    );
  }

  return (
    <Badge variant="ppv" className="gap-1 text-xs">
      <span>🔒</span>
      PPV {formatCurrency(attachment.price)}
      {attachment.label && ` — ${attachment.label}`}
    </Badge>
  );
}
