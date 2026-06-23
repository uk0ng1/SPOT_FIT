import { useState } from 'react';
import { SectionTitle } from '../../components/common/SectionTitle';
import { LeadTable } from '../../components/broker/LeadTable';

const filters = ['전체', '신규 문의', '상담 필요', '연락 완료', '계약 검토'];

export function BrokerLeadManagementPage() {
  const [filter, setFilter] = useState('전체');

  return (
    <section className="page broker-page">
      <SectionTitle
        title="문의 고객 관리"
        description="등록 매물에 관심을 보인 예비 창업자의 상담 상태를 관리하세요."
      />
      <div className="filter-tabs">
        {filters.map((item) => <button className={filter === item ? 'active' : ''} key={item} onClick={() => setFilter(item)}>{item}</button>)}
      </div>
      <div className="ui-card">
        <LeadTable filter={filter} />
      </div>
    </section>
  );
}
