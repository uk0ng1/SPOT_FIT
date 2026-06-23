import { useState } from 'react';
import { Eye, RefreshCw } from 'lucide-react';
import { brokerLeads, type LeadStatus } from '../../data/brokerMockData';
import { Badge } from '../common/Badge';

const statusFlow: LeadStatus[] = ['신규 문의', '상담 필요', '연락 완료', '계약 검토'];

const statusTone: Record<LeadStatus, 'blue' | 'violet' | 'mint' | 'green'> = {
  '신규 문의': 'blue',
  '상담 필요': 'violet',
  '연락 완료': 'mint',
  '계약 검토': 'green',
};

export function LeadTable({ filter = '전체' }: { filter?: string }) {
  const [leads, setLeads] = useState(brokerLeads);
  const visibleLeads = filter === '전체' ? leads : leads.filter((lead) => lead.status === filter);

  const advanceStatus = (id: number) => {
    setLeads((current) => current.map((lead) => {
      if (lead.id !== id) return lead;
      const next = statusFlow[(statusFlow.indexOf(lead.status) + 1) % statusFlow.length];
      return { ...lead, status: next };
    }));
  };

  return (
    <div className="broker-table-wrap">
      <table className="broker-table">
        <thead>
          <tr>
            <th>고객명</th>
            <th>희망 업종</th>
            <th>창업 예산</th>
            <th>관심 매물</th>
            <th>문의 내용</th>
            <th>상태</th>
            <th>액션</th>
          </tr>
        </thead>
        <tbody>
          {visibleLeads.map((lead) => (
            <tr key={lead.id}>
              <td>{lead.name}</td>
              <td>{lead.industry}</td>
              <td>{lead.budget}</td>
              <td>{lead.property}</td>
              <td>{lead.message}</td>
              <td><Badge tone={statusTone[lead.status]}>{lead.status}</Badge></td>
              <td>
                <div className="table-actions">
                  <button aria-label="상세 보기"><Eye size={17} /></button>
                  <button aria-label="상태 변경" onClick={() => advanceStatus(lead.id)}><RefreshCw size={17} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
