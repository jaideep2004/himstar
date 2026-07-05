import { ParticipantModulePage } from "@/components/participant-module-page";

export default function ParticipantSupportPage() {
  return (
    <ParticipantModulePage
      eyebrow="Help"
      title="Help & Support"
      description="Support requests, help articles, and dispute status will appear here."
      actionHref="/participant/notifications"
      actionLabel="View Updates"
    />
  );
}
