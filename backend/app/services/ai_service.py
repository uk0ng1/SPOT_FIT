from __future__ import annotations

import json
import os
import urllib.error
import urllib.request

from app.schemas.models import AiSummaryRequest, AiSummaryResult


GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
DEFAULT_MODEL = "gemini-2.5-pro"
REQUEST_TIMEOUT_SECONDS = 30


# 추천 점수화의 다섯 항목과 배점. scoring_service.ScoreBreakdown 기준과 일치해야 한다.
SCORE_CATEGORIES = [
  ("conditionScore", "조건 적합", 30, "예산·면적·층수 등 입력한 창업 조건과 매물의 일치도"),
  ("trafficScore", "유동인구", 30, "반경 500m 내 이용자 수 규모(경쟁 밀도 보정 포함)"),
  ("targetScore", "타겟 적합", 20, "목표 고객층의 성별·연령 비율 적합도"),
  ("competitionScore", "경쟁 강도", 10, "반경 내 동일 업종 경쟁업체 수의 적정성"),
  ("rentScore", "임대료 부담", 10, "예산 대비 월 임대료·관리비 부담 수준"),
]


def grade_label(score: float | None) -> str:
  if score is None:
    return "조건 적합도"
  if score >= 85:
    return "매우 적합"
  if score >= 70:
    return "적합"
  if score >= 55:
    return "보통"
  if score >= 40:
    return "주의 필요"
  return "부적합"


def category_level(ratio: float) -> str:
  if ratio >= 0.8:
    return "매우 우수"
  if ratio >= 0.6:
    return "양호"
  if ratio >= 0.4:
    return "보통"
  if ratio >= 0.2:
    return "다소 미흡"
  return "취약"


def extract_scores(recommendation: dict) -> list[dict]:
  raw = recommendation.get("scores") or {}
  rows: list[dict] = []
  for key, label, max_points, description in SCORE_CATEGORIES:
    value = raw.get(key)
    if value is None:
      continue
    ratio = value / max_points if max_points else 0
    rows.append(
      {
        "key": key,
        "label": label,
        "value": value,
        "max": max_points,
        "ratio": ratio,
        "level": category_level(ratio),
        "description": description,
      }
    )
  return rows


def build_facts(payload: AiSummaryRequest) -> dict:
  listing = payload.listing or {}
  recommendation = payload.recommendation or {}
  market = recommendation.get("marketAnalysis") or {}
  bep = payload.bepResult or {}
  conditions = payload.startupConditions or {}

  score = recommendation.get("score")
  grade = recommendation.get("grade") or grade_label(score)

  return {
    "businessType": payload.businessType,
    "listing": {
      "name": listing.get("name") or listing.get("storeName"),
      "dong": listing.get("dong") or market.get("district") or listing.get("location"),
      "propertyType": listing.get("propertyType") or listing.get("type"),
      "commercialGrade": listing.get("commercialGrade") or listing.get("grade"),
      "areaPyeong": listing.get("areaPyeong"),
      "deposit": listing.get("deposit"),
      "rent": listing.get("rent"),
      "maintenanceFee": listing.get("maintenanceFee"),
      "premium": listing.get("premium"),
      "parking": listing.get("parking"),
    },
    "conditions": conditions,
    "recommendation": {
      "score": score,
      "grade": grade,
      "rank": recommendation.get("rank"),
      "reasons": recommendation.get("reasons") or [],
    },
    "categories": extract_scores(recommendation),
    "market": {
      "radius": market.get("radius"),
      "totalVisitors": market.get("totalVisitors"),
      "targetGenderRatio": market.get("targetGenderRatio"),
      "targetAgeRatio": market.get("targetAgeRatio"),
      "competitorCount": market.get("competitorCount"),
      "district": market.get("district"),
      "salesInfo": market.get("salesInfo"),
    },
    "bep": {
      "monthlySales": bep.get("monthlySales"),
      "expectedProfit": bep.get("expectedProfit"),
      "bepCustomersPerDay": bep.get("bepCustomersPerDay"),
      "profitMargin": bep.get("profitMargin"),
    },
  }


def build_prompt(facts: dict) -> str:
  category_lines = "\n".join(
    f"- {row['label']}: {row['value']}/{row['max']}점 ({row['level']}) — {row['description']}"
    for row in facts["categories"]
  ) or "- 세부 점수 정보 없음"

  data_json = json.dumps(facts, ensure_ascii=False, indent=2)

  return f"""당신은 춘천시 상권·입지 분석 전문가입니다. 아래 데이터를 바탕으로 예비 창업자를 위한 '최종 창업 입지 리포트'를 한국어로 작성하세요.

[업종] {facts['businessType']}
[추천 점수] {facts['recommendation']['score']}점 / {facts['recommendation']['grade']}

[항목별 점수 — 총 100점]
{category_lines}

[참고 데이터(JSON)]
{data_json}

[작성 규칙]
1. 반드시 위 5개 항목(조건 적합 30점, 유동인구 30점, 타겟 적합 20점, 경쟁 강도 10점, 임대료 부담 10점) 각각을 근거로 분석하세요.
2. 아래 형식을 정확히 따르세요. 각 항목은 점수와 함께 2~3문장으로 평가합니다.

■ 종합 평가
(추천 점수와 등급을 언급하며 이 입지의 전반적 적합도를 3~4문장으로 요약)

■ 항목별 분석
1. 조건 적합 (해당 점수/30): ...
2. 유동인구 (해당 점수/30): ...
3. 타겟 적합 (해당 점수/20): ...
4. 경쟁 강도 (해당 점수/10): ...
5. 임대료 부담 (해당 점수/10): ...

■ 강점과 리스크
- 강점: (점수가 높은 항목 중심으로)
- 리스크: (점수가 낮은 항목 중심으로 보완 방안 포함)

■ 손익 관점 제언
(BEP 데이터가 있으면 월 예상매출/손익분기 고객수를 언급, 없으면 수익성 시뮬레이션 권장)

[주의]
- 제공된 데이터에 근거해 작성하고, 없는 수치를 지어내지 마세요(특히 매출·고객수).
- 과장 없이 객관적이고 실용적인 톤으로, 전체 분량은 500~700자 내외로 작성하세요.
- 마크다운 기호(#, *, **)는 사용하지 말고 위 ■ 형식 그대로 출력하세요."""


def call_gemini(prompt: str, api_key: str, model: str) -> str:
  url = GEMINI_ENDPOINT.format(model=model)
  body = json.dumps(
    {
      "contents": [{"parts": [{"text": prompt}]}],
      "generationConfig": {
        "temperature": 0.6,
        "maxOutputTokens": 4096,
        # 사고(thinking) 토큰이 출력 한도를 공유하므로, maxOutputTokens를 충분히 늘려
        # 사고 후 본문이 잘리지 않게 한다. thinkingBudget을 지정하지 않으면 모델이
        # 자동으로 사고 분량을 조절한다(dynamic thinking).
      },
    }
  ).encode("utf-8")

  request = urllib.request.Request(
    url,
    data=body,
    method="POST",
    headers={
      "Content-Type": "application/json",
      "x-goog-api-key": api_key,
    },
  )

  with urllib.request.urlopen(request, timeout=REQUEST_TIMEOUT_SECONDS) as response:
    data = json.loads(response.read().decode("utf-8"))

  candidates = data.get("candidates") or []
  if not candidates:
    raise ValueError("Gemini 응답에 candidates가 없습니다.")
  parts = candidates[0].get("content", {}).get("parts") or []
  text = "".join(part.get("text", "") for part in parts).strip()
  if not text:
    raise ValueError("Gemini 응답 텍스트가 비어 있습니다.")
  return text


def fallback_summary(facts: dict) -> str:
  listing = facts["listing"]
  recommendation = facts["recommendation"]
  bep = facts["bep"]

  dong = listing.get("dong") or "해당 지역"
  property_type = listing.get("propertyType") or "상가 매물"
  grade = listing.get("commercialGrade") or "미확인"
  rent = listing.get("rent")
  score = recommendation.get("score")

  lines = ["■ 종합 평가"]
  if score is not None:
    lines.append(
      f"{dong}의 {property_type}는 {facts['businessType']} 업종 기준 추천 점수 {score}점"
      f"({recommendation.get('grade')})으로 평가되었습니다. 상권등급은 {grade}이며"
      f"{f' 월세는 {rent}만원 수준입니다.' if rent is not None else ' 임대 조건을 함께 검토해야 합니다.'}"
    )
  else:
    lines.append(f"{dong}의 {property_type}로 {facts['businessType']} 업종 검토에 활용할 수 있습니다.")

  if facts["categories"]:
    lines.append("")
    lines.append("■ 항목별 분석")
    for index, row in enumerate(facts["categories"], start=1):
      lines.append(f"{index}. {row['label']} ({row['value']}/{row['max']}): {row['level']} 수준입니다.")

  bep_customers = bep.get("bepCustomersPerDay")
  if bep_customers is not None:
    lines.append("")
    lines.append("■ 손익 관점 제언")
    lines.append(f"손익분기 기준으로는 하루 약 {bep_customers}명의 고객 확보가 필요합니다.")
  else:
    lines.append("")
    lines.append("■ 손익 관점 제언")
    lines.append("수익성 시뮬레이션을 먼저 진행하면 더 정확한 손익 분석을 제공할 수 있습니다.")

  return "\n".join(lines)


def generate_location_summary(payload: AiSummaryRequest) -> AiSummaryResult:
  # 백엔드 전용 최종 리포트 생성. 추천(점수화)은 하지 않고, 선택 매물·항목별 점수·BEP
  # 결과를 자연어 리포트로 변환한다. Gemini 호출 실패 시 규칙 기반 fallback을 사용한다.
  facts = build_facts(payload)
  api_key = os.getenv("GEMINI_API_KEY")
  model = os.getenv("GEMINI_MODEL") or DEFAULT_MODEL

  if not api_key:
    return AiSummaryResult(summary=fallback_summary(facts))

  try:
    summary = call_gemini(build_prompt(facts), api_key, model)
    return AiSummaryResult(summary=summary)
  except (urllib.error.URLError, ValueError, KeyError, TimeoutError):
    return AiSummaryResult(summary=fallback_summary(facts))
