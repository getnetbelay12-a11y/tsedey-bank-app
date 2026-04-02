import { useState } from 'react';

import { RecommendationPanel } from '../recommendations/RecommendationPanel';
import { SupportChatWorkspace } from './SupportChatWorkspace';

const supportMembers = [
  { memberId: 'meseret-alemu', label: 'Meseret Alemu' },
  { memberId: 'abebe-kebede', label: 'Abebe Kebede' },
] as const;

export function SupportInboxPage() {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    supportMembers[0].memberId,
  );

  return (
    <div className="page-stack">
      <RecommendationPanel
        memberId={selectedMemberId}
        compact
        title="Support Next Best Actions"
        description="Guided follow-up, setup help, and service recovery recommendations for support staff."
      />
      <div className="recommendation-selector-row">
        {supportMembers.map((member) => (
          <button
            key={member.memberId}
            type="button"
            className={
              selectedMemberId === member.memberId
                ? 'recommendation-selector active'
                : 'recommendation-selector'
            }
            onClick={() => setSelectedMemberId(member.memberId)}
          >
            {member.label}
          </button>
        ))}
      </div>
      <SupportChatWorkspace selectedMemberId={selectedMemberId} />
    </div>
  );
}
