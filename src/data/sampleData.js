// 조선후기 야담 문학 연구 아카이브 분류 상수, 샘플 데이터 및 날짜 유틸리티

export const MATERIAL_CATEGORIES = [
  '전체',
  '논문',
  '저서',
  '번역서',
  '웹사이트',
  '칼럼',
  '신문기사',
  '기타',
]

export const MATERIAL_REGIONS = [
  '전체',
  '한국',
  '일본',
  '중국',
  '영미권',
  '유럽',
  '기타',
]

export const MATERIAL_LANGUAGES = [
  '전체',
  '한국어',
  '영어',
  '일본어',
  '중국어',
  '기타',
]

export const IDEA_CATEGORIES = ['강의안', '칼럼', '유튜브·카드뉴스', '기타 초고']

export const IDEA_STATUSES = ['아이디어', '초고 작성 중', '검토 완료']

// Firestore Timestamp 또는 문자열 날짜를 밀리초(정렬용)로 변환
export function getTimestampMillis(value) {
  if (!value) return Date.now()
  if (typeof value?.toMillis === 'function') return value.toMillis()
  if (typeof value?.toDate === 'function') return value.toDate().getTime()
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    return Number.isNaN(parsed) ? 0 : parsed
  }
  return 0
}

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
    author: '한국 한문학 연구회',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2025',
    source: '『한문학보』 제48집',
    title: '조선 후기 야담집에 나타난 지식인의 자의식과 해학',
    summary:
      '『어우야담』과 『청구야담』에 수록된 몰락 양반 일화를 중심으로, 조선 후기 사대부 계층이 겪은 신분적 균열과 이를 웃음으로 승화한 서사 전략을 분석한 연구 논문입니다.',
    excerptText:
      '조선 후기 야담 속 지식인들은 스스로의 궁핍과 좌절을 엄숙하게 은폐하기보다, 오히려 한바탕 웃음과 자기 풍자의 대상으로 끌어내어 시대의 균열을 증언하였다.',
    tags: ['어우야담', '청구야담', '지식인', '해학'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI 논문 원문 보기',
    dateString: '2025-11-18',
  },
  {
    category: '저서',
    author: 'Michael J. Pettid 외 (예시)',
    countryOrRegion: '영미권',
    language: '영어',
    publicationYear: '2023',
    source: '영미권 한국학 총서 (샘플)',
    title: 'Late Chosŏn Yadam: Orality, Print, and Social Mobility',
    summary:
      '구비 전승과 한문 필사본 문화가 교차하며 형성된 조선 후기 야담의 서사적 역동성과 신분 이동 담론을 영미권 한국학 시각에서 정리한 개론서입니다.',
    excerptText:
      'Yadam narratives bridged elite literary Chinese and vibrant vernacular storytelling, giving voice to merchants, women, and fallen scholars across late Choson society.',
    tags: ['해외연구', '영미권', '구비전승', '신분이동'],
    externalUrl: 'https://www.riss.kr/index.do',
    linkLabel: '서지 및 도서 정보 보기',
    dateString: '2025-08-12',
  },
  {
    category: '번역서',
    author: '유몽인 저 · 야담번역연구모임 역',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2024',
    source: '고전문학 역주 총서',
    title: '신편 완역 『어우야담』: 17세기 조선의 풍속과 기이한 인물들',
    summary:
      '유몽인의 『어우야담』을 선본 대교를 거쳐 현대어로 완역하고, 야담 속 실존 인물·지명·고사(故事)에 대한 상세한 역주를 덧붙인 번역서입니다.',
    excerptText:
      '유몽인은 세속의 기이한 일과 항간의 우스갯소리까지 버리지 않고 기록함으로써, 정사가 담아내지 못한 17세기 조선 사회의 생생한 표정을 남겼다.',
    tags: ['어우야담', '유몽인', '역주', '번역서'],
    externalUrl: 'https://db.itkc.or.kr/',
    linkLabel: '고전번역 자료 보기',
    dateString: '2025-05-20',
  },
  {
    category: '논문',
    author: '야마다 다케시 (예시)',
    countryOrRegion: '일본',
    language: '일본어',
    publicationYear: '2024',
    source: '『朝鮮学報』 (샘플)',
    title: '朝鮮後期野談集における都市空間と庶民の表象',
    summary:
      '18~19세기 한양 시전(市廛)과 여항 공간이 야담집 서사 속에서 어떻게 역동적인 삶의 무대로 재현되는지 일본 내 조선학 연구 관점에서 고찰한 논문입니다.',
    excerptText:
      '18世紀以降の野談集においては、漢陽の市井空間が単なる背景ではなく、身分を超えた人間関係と欲望が交錯する舞台として描かれている。',
    tags: ['일본연구', '도시공간', '여항', '동계야담'],
    externalUrl: 'https://www.riss.kr/index.do',
    linkLabel: '해외 학술 논문 검색',
    dateString: '2025-03-14',
  },
  {
    category: '웹사이트',
    author: '한국고전번역원',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2025',
    source: '한국고전종합DB',
    title: '한국고전종합DB 야담 원문·번역 통합 검색 아카이브',
    summary:
      '『어우야담』, 『청구야담』, 『동야휘집』 등 주요 한문 야담 문헌의 원문 이미지, 교감 텍스트, 국역본을 무료로 대조 열람할 수 있는 대표 디지털 아카이브입니다.',
    excerptText:
      '한문 원문과 국역문을 나란히 대조하며 이본(異本) 간 표기 차이와 인물 색인을 추적할 수 있어 야담 기초 연구의 필수 데이터베이스로 활용됩니다.',
    tags: ['디지털아카이브', '원문DB', '동야휘집', '이본대조'],
    externalUrl: 'https://db.itkc.or.kr/',
    linkLabel: '한국고전종합DB 바로가기',
    dateString: '2025-01-10',
  },
  {
    category: '신문기사',
    author: '인문고전 기획팀',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2025',
    source: '주간 인문칼럼 (샘플)',
    title: '조선 후기 야담의 여성 인물들: 운명을 개척한 지혜의 서사',
    summary:
      '수동적인 희생자에 머물지 않고 지략과 언변으로 위기를 돌파한 야담 속 여성 인물들의 사례를 대중 독자의 눈높이로 소개한 신문 기획 기사입니다.',
    excerptText:
      '청구야담과 계서야담에 등장하는 평민 여성과 기생 인물들은 기존 예법의 틀을 재치 있게 비틀며 당대 사회의 모순을 날카롭게 비추었다.',
    tags: ['여성서사', '계서야담', '대중칼럼', '신문기사'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: '관련 기사·자료 보기',
    dateString: '2024-12-08',
  },
]

export const SAMPLE_IDEAS = [
  {
    category: '강의안',
    status: '초고 작성 중',
    title: '대학원 세미나: 「어우야담」과 17세기 야담 서사의 전환점',
    targetAudience: '한문학과 대학원생',
    content:
      '1부: 필기(筆記)에서 야담집으로 넘어가는 서사 양식의 변화 점검.\n2부: 『어우야담』과 『청구야담』의 동일 화소(話素) 변이 양상을 비교 분석하여 발표문 주제 도출.',
    tags: ['어우야담', '야담서사', '대학원세미나'],
    dateString: '2026-12-10',
  },
  {
    category: '칼럼',
    status: '검토 완료',
    title: '야담이 들려주는 조선 후기 한양 골목의 경제사와 인간 군상',
    targetAudience: '인문 교양지 독자',
    content:
      '시전 상인과 거간꾼, 몰락한 양반이 한양 종루 거리에서 마주치는 야담 속 장면을 통해 18세기 상업 도시의 풍경과 인간적 온기를 1,500자 내외로 풀어낸 칼럼 초고.',
    tags: ['한양', '경제사', '야담칼럼'],
    dateString: '2026-12-04',
  },
  {
    category: '유튜브·카드뉴스',
    status: '아이디어',
    title: '5분 만에 만나는 조선의 베스트셀러 이야기꾼: 「청구야담」 입문',
    targetAudience: '일반 대중 및 학부생',
    content:
      '[도입] 조선 시대에도 웹소설처럼 돌려 읽던 인기 이야기 모음집이 있었다?\n[본론] 『청구야담』 편찬 배경과 가장 사랑받은 에피소드 2편 소개\n[마무리] 오늘날 우리가 야담을 읽어야 하는 이유',
    tags: ['청구야담', '대중강연', '카드뉴스'],
    dateString: '2026-11-28',
  },
]
