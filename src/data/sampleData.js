// 한문학 연구 아카이브 초기 샘플 데이터 및 날짜 변환 유틸리티

export const RESEARCH_CATEGORIES = ['전체', '논문', '고전 번역', '강연 자료']

export const IDEA_CATEGORIES = ['강의안', '칼럼', '유튜브·카드뉴스', '기타 초고']

export const IDEA_STATUSES = ['아이디어', '초고 작성 중', '검토 완료']

// Firestore Timestamp 또는 문자열 날짜를 YYYY-MM-DD 형식으로 안전하게 변환
export function formatDateValue(value) {
  if (!value) return '방금 전'
  if (typeof value?.toDate === 'function') {
    return value.toDate().toISOString().slice(0, 10)
  }
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10)
  }
  if (typeof value === 'string') {
    return value.slice(0, 10)
  }
  return '방금 전'
}

export const SAMPLE_MATERIALS = [
  {
    category: '논문',
    title: '조선 후기 야담집에 나타난 지식인의 자의식과 해학',
    source: '『한문학보』 제48집',
    summary:
      '『어우야담』과 『청구야담』에 수록된 몰락 양반 일화를 중심으로, 조선 후기 사대부 계층이 겪은 신분적 균열과 이를 웃음으로 승화한 서사 전략을 분석한 논문입니다.',
    tags: ['조선후기', '야담', '지식인', '어우야담'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI 논문 원문 보기',
    dateString: '2025-11-18',
  },
  {
    category: '고전 번역',
    title: '연암 박지원 『열하일기』 중 〈일신수필(馹汛隨筆)〉 현대어 역주',
    source: '한국고전번역 연구총서',
    summary:
      '압록강을 건너 요동 벌판에 들어서며 느낀 연암의 경이감과 문명 인식을 살려 번역하고, 한문 원문의 비유와 고사를 일반 독자도 읽기 쉽게 주석을 달아 정리했습니다.',
    tags: ['박지원', '열하일기', '고전번역', '실학'],
    externalUrl: 'https://db.itkc.or.kr/',
    linkLabel: '고전종합DB 자료 보기',
    dateString: '2025-09-05',
  },
  {
    category: '강연 자료',
    title: '한시(漢詩)의 대우법(對偶法)과 정서적 울림: 퇴계와 다산의 시',
    source: '인문고전 시민강좌 특별 강연록',
    summary:
      '칠언율시와 오언율시에서 자연의 경물과 시인의 내면이 대칭을 이루며 깊은 여운을 만들어 내는 원리를 실제 한시 작품 6편과 함께 해설한 강의안입니다.',
    tags: ['한시', '대우법', '퇴계이황', '정약용'],
    externalUrl: 'https://www.riss.kr/index.do',
    linkLabel: '강연 참고 자료 보기',
    dateString: '2025-06-22',
  },
  {
    category: '논문',
    title: '다산 정약용 『목민심서』의 위민(爲民) 정신과 공직 윤리',
    source: '『다산학』 제44호',
    summary:
      '목민관의 청렴(淸廉)과 애민(愛民)을 규정한 『목민심서』 〈율기육조〉의 조목들을 오늘날의 공공 행정 윤리 및 리더십 담론과 연결하여 재해석한 연구입니다.',
    tags: ['정약용', '목민심서', '실학', '공직윤리'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: '학술지 원문 보기',
    dateString: '2025-03-10',
  },
  {
    category: '고전 번역',
    title: '19세기 여항문인(閭巷文人) 시사(詩社) 서문 선집 역해',
    source: '고전문학 번역자료집',
    summary:
      '조선 후기 중인 출신 문인들이 결성한 송석원시사(松石園詩社) 관련 서문과 기문을 완역하고, 신분의 제약을 넘어 예술적 연대를 추구했던 문학사를 조명했습니다.',
    tags: ['여항문인', '시사', '조선후기', '고전번역'],
    externalUrl: 'https://db.itkc.or.kr/',
    linkLabel: '원문 및 해제 보기',
    dateString: '2024-12-14',
  },
]

export const SAMPLE_IDEAS = [
  {
    category: '강의안',
    status: '초고 작성 중',
    title: '교양 한문 특강: 「맹자」의 호연지기(浩然之氣)와 오늘날의 용기',
    targetAudience: '학부 교양 수강생 (1~2학년)',
    content:
      '1교시: 맹자 〈공손추 상〉 원문 구절을 소리 내어 읽고, "기(氣)"가 단순한 기분이 아니라 도덕적 실천에서 쌓이는 당당함임을 설명.\n2교시: 일상에서 마주하는 작은 불의 앞에서 눈치 보지 않고 목소리를 낸 사례를 학생들과 토론.',
    tags: ['맹자', '호연지기', '교양강의'],
    dateString: '2026-12-10',
  },
  {
    category: '칼럼',
    status: '검토 완료',
    title: '다산이 유배지에서 아들에게 보낸 편지: 삶의 태도를 묻다',
    targetAudience: '일간지 인문 칼럼 독자',
    content:
      '강진 유배 시절 정약용이 두 아들에게 보낸 가서(家書) 중 "폐족(廢族)일수록 독서와 예의를 놓지 말라"는 당부를 인용. 성취와 속도만을 좇는 현대 사회에서 고전이 건네는 내면의 단단함을 1,200자 분량으로 풀어내는 칼럼 초고.',
    tags: ['정약용', '유배지편지', '인문칼럼'],
    dateString: '2026-12-04',
  },
  {
    category: '유튜브·카드뉴스',
    status: '아이디어',
    title: '3분 만에 읽는 연암 박지원: "법고창신(法古創新)"이란 무엇인가',
    targetAudience: '2030 인문학 입문자 및 SNS 구독자',
    content:
      '[카드 1] 옛것을 본받되 새것을 창조한다?\n[카드 2] "옛글을 그대로 베끼면 앵무새에 불과하다" — 박지원의 일갈\n[카드 3] 오늘날 우리의 글쓰기와 기획에 적용하는 법고창신 3원칙',
    tags: ['박지원', '법고창신', '카드뉴스'],
    dateString: '2026-11-28',
  },
]
