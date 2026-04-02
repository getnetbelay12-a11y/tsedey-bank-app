import { useState } from 'react';

import { Panel } from '../../shared/components/Panel';
import { SimpleTable } from '../../shared/components/SimpleTable';
import { RecommendationPanel } from '../recommendations/RecommendationPanel';

const loanRows = [
  {
    loanId: 'LN-1001',
    memberId: 'abebe-kebede',
    memberName: 'Abebe Kebede',
    amount: 'ETB 500,000',
    level: 'Branch',
    status: 'Submitted',
  },
  {
    loanId: 'LN-1002',
    memberId: 'mekdes-ali',
    memberName: 'Mekdes Ali',
    amount: 'ETB 24,000,000',
    level: 'District',
    status: 'Forwarded',
  },
  {
    loanId: 'LN-1003',
    memberId: 'meseret-alemu',
    memberName: 'Yonas Taye',
    amount: 'ETB 32,000,000',
    level: 'Head Office',
    status: 'Review',
  },
] as const;

export function LoanMonitoringPage() {
  const [selectedMemberId, setSelectedMemberId] = useState<string>(
    loanRows[1].memberId,
  );

  return (
    <div className="page-stack">
      <RecommendationPanel
        memberId={selectedMemberId}
        compact
        title="Loan Workflow Insights"
        description="Repayment support, top-up opportunity, and loan follow-up cues for staff."
      />
      <Panel
        title="Loan Monitoring"
        description="Filterable operational loan queue for branch, district, and head office staff."
      >
        <div className="recommendation-selector-row">
          {loanRows.map((loan) => (
            <button
              key={loan.loanId}
              type="button"
              className={
                selectedMemberId === loan.memberId
                  ? 'recommendation-selector active'
                  : 'recommendation-selector'
              }
              onClick={() => setSelectedMemberId(loan.memberId)}
            >
              {loan.loanId} · {loan.memberName}
            </button>
          ))}
        </div>
        <SimpleTable
          headers={['Loan ID', 'Member', 'Amount', 'Level', 'Status']}
          rows={loanRows.map((loan) => [
            loan.loanId,
            loan.memberName,
            loan.amount,
            loan.level,
            loan.status,
          ])}
        />
      </Panel>
    </div>
  );
}
