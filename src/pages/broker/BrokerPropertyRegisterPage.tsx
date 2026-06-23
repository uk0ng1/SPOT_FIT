import { SectionTitle } from '../../components/common/SectionTitle';
import { PropertyRegisterForm } from '../../components/broker/PropertyRegisterForm';

export function BrokerPropertyRegisterPage() {
  return (
    <section className="page broker-page">
      <SectionTitle
        title="공실 매물 등록"
        description="매물 정보를 입력하면 예비 창업자 조건과 매칭되어 추천 매물로 노출됩니다."
      />
      <PropertyRegisterForm />
    </section>
  );
}
