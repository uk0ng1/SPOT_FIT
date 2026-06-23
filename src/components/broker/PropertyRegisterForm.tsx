import { useState } from 'react';
import { ImagePlus, Save, Send } from 'lucide-react';
import { Button } from '../common/Button';

const initialForm = {
  name: '강남역 앞문 신규 매물',
  region: '춘천 강원대 앞문',
  address: '강원특별자치도 춘천시 효자동 12-3',
  industry: '카페/디저트',
  deposit: '1,000만원',
  rent: '80만원',
  fee: '10만원',
  premium: '없음',
  size: '14평',
  floor: '1층',
  parking: '가능',
  vacant: '공실',
  description: '대학가 유동인구가 풍부하고 전면 노출이 좋은 1층 매물입니다.',
};

export function PropertyRegisterForm() {
  const [form, setForm] = useState(initialForm);

  const update = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="register-layout">
      <form className="register-form" onSubmit={(event) => event.preventDefault()}>
        {Object.entries({
          name: '매물명',
          region: '지역',
          address: '상세 위치',
          industry: '추천 업종',
          deposit: '보증금',
          rent: '월세',
          fee: '관리비',
          premium: '권리금',
          size: '면적',
          floor: '층수',
          parking: '주차 가능 여부',
          vacant: '현재 공실 여부',
        }).map(([key, label]) => (
          <label key={key}>
            <span>{label}</span>
            <input value={form[key as keyof typeof form]} onChange={(event) => update(key as keyof typeof form, event.target.value)} />
          </label>
        ))}
        <label className="full-span">
          <span>매물 설명</span>
          <textarea value={form.description} onChange={(event) => update('description', event.target.value)} />
        </label>
        <div className="upload-placeholder full-span">
          <ImagePlus size={30} />
          <strong>사진 업로드 영역</strong>
          <span>실제 업로드 기능은 추후 연결됩니다.</span>
        </div>
        <div className="register-actions full-span">
          <Button variant="secondary" type="button"><Save size={18} /> 임시 저장</Button>
          <Button type="button" onClick={() => alert('매물이 등록되었습니다.')}><Send size={18} /> 매물 등록하기</Button>
        </div>
      </form>
      <aside className="preview-property-card">
        <h3>입력 매물 미리보기</h3>
        <div className="store-photo photo-1" />
        <strong>{form.name}</strong>
        <p>{form.region}</p>
        <dl>
          <div><dt>보증금</dt><dd>{form.deposit}</dd></div>
          <div><dt>월세</dt><dd>{form.rent}</dd></div>
          <div><dt>관리비</dt><dd>{form.fee}</dd></div>
          <div><dt>추천 업종</dt><dd>{form.industry}</dd></div>
        </dl>
        <div className="fit-score blue"><b>87점</b><span>예상 적합도</span></div>
      </aside>
    </div>
  );
}
