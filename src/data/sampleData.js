// 조선후기 야담 문학 연구 아카이브 분류 상수, 검증된 한국 야담 논문 데이터 및 날짜 유틸리티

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

// 최근 10년(2016~2026) 한국 KCI 등재 학술지 기반 검증 논문 9편
export const VERIFIED_KOREAN_YADAM_PAPERS = [
  {
    category: '논문',
    author: '남궁윤',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2025',
    source: '『동방학』 제53집 (한서대학교 동양고전연구소)',
    title: '『청구야담』에 서술된 평(評)의 양상과 찬술의식',
    summary:
      '조선 후기 대표 야담집인 『청구야담』 서사 말미나 중간에 배치된 편찬자·서술자의 평(評)을 분석하여, 이야기 전승과 결합된 당대 찬술 의식과 윤리적 판단 양상을 고찰한 KCI 등재 논문입니다.',
    excerptText: '',
    tags: ['청구야담', '찬술의식', '서사평', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2025-06-01',
  },
  {
    category: '논문',
    author: '정환국',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2024',
    source: '『국문학연구』 제50호 (235~270쪽)',
    title: '『동야휘집』의 이야기 변개 전모와 그 성격',
    summary:
      '이원명의 『동야휘집』에 수록된 260편 전편을 대상으로, 전대 야담집의 이야기들이 어떻게 윤색·재구성되었는지 변개의 전모와 서술 원리를 종합적으로 규명한 연구입니다.',
    excerptText: '',
    tags: ['동야휘집', '이원명', '변개양상', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2024-11-01',
  },
  {
    category: '논문',
    author: '이강석',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2024',
    source: '『한국한문학연구』 제90집 (한국한문학회)',
    title:
      '『동야휘집』의 구성원리와 편찬의식에 관하여 -편찬의 구체적 원칙과 문학적 기획 의도를 중심으로-',
    summary:
      '조선 후기 야담의 총결산으로 평가되는 『동야휘집』의 체제와 배열 방식을 분석하여, 편찬자가 세운 구체적 수록 원칙과 문학적 기획 의도를 심층적으로 밝힌 논문입니다.',
    excerptText: '',
    tags: ['동야휘집', '구성원리', '편찬의식', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2024-06-01',
  },
  {
    category: '논문',
    author: '김경회',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2022',
    source: '『한국민족문화』 제82집 (부산대학교 한국민족문화연구소)',
    title:
      '『청구야담(靑丘野談)』에 나타난 암행어사(暗行御史)에 관한 성찰 연구 - 유의(柳誼)의 일화를 중심으로 -',
    summary:
      '『청구야담』에 실린 암행어사 유의의 일화를 중심으로, 조선 후기 서술자가 암행어사 제도와 지방 통치 체제의 현실에 대해 지녔던 비판적 문제의식과 제도적 성찰을 분석했습니다.',
    excerptText: '',
    tags: ['청구야담', '암행어사', '유의', '지방통치', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2022-05-01',
  },
  {
    category: '논문',
    author: '남궁윤',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2022',
    source: '『한국문학연구』 제49집 (동국대학교 한국문학연구소)',
    title: '계보를 획득한 야담들과 그 서사적 특징',
    summary:
      '『청구야담』을 비롯한 야담 서사가 인물·가문 계보와 결합하면서 획득하는 서사적 안정성과 전승 효과를 분석하고, 계보화 전략이 야담의 문학적 성격에 미친 영향을 고찰했습니다.',
    excerptText: '',
    tags: ['청구야담', '가문계보', '서사특징', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2022-04-01',
  },
  {
    category: '논문',
    author: '이강석',
    countryOrRegion: '한국',
    language: '영어',
    publicationYear: '2022',
    source: '『한문학보』 제47집 (우리한문학회)',
    title:
      'About the character imagery and narrative composition revealed in 「Yuksinipjeoljangweichung(六臣立節仗危忠)」 in 『Dongyahwijip(東野彙輯)』 -Focusing on the comparison with 「Yuksinjeon(六臣傳)」-',
    summary:
      '『동야휘집』 수록 「육신입절장위충」을 남효온의 「육신전」과 대비하여, 야담집 속에서 사육신 인물 형상과 서사 구성이 어떻게 변모·재해석되는지 영문으로 분석한 KCI 등재 논문입니다.',
    excerptText: '',
    tags: ['동야휘집', '육신전', '인물형상', '영문논문', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2022-09-01',
  },
  {
    category: '논문',
    author: '오유진',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2021',
    source: 'KCI 연계 학술문헌 (2021년 11월 게재)',
    title: '토론을 활용한 어우야담 교육 방법의 모색',
    summary:
      '고전소설 중심의 문학교육에서 벗어나 현실 밀착성과 비판적 사유가 풍부한 유몽인의 『어우야담』을 수업에 도입하고, 4단계 토론 학습 모형을 설계·적용한 교육 연구 논문입니다.',
    excerptText: '',
    tags: ['어우야담', '고전문학교육', '토론수업', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2021-11-01',
  },
  {
    category: '논문',
    author: '이지영',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2017',
    source: '『한국고전연구』 제36집',
    title: '『어우야담』 소재 귀신담의 서사 전개 양상과 의미',
    summary:
      '『어우야담』에 수록된 귀신담 40편 전체를 인간과 귀신의 만남 양상에 따라 6가지 유형으로 분류하고, 유몽인이 표출한 삶의 정도 지향과 사회 현실 비판·주체적 귀신 인식을 규명했습니다.',
    excerptText: '',
    tags: ['어우야담', '귀신담', '유몽인', '서사유형', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2017-06-01',
  },
  {
    category: '논문',
    author: '정출헌',
    countryOrRegion: '한국',
    language: '한국어',
    publicationYear: '2017',
    source: '『한국한문학연구』 제67집 (한국한문학회)',
    title:
      '야담의 口演 현장과 敍事雜錄으로의 전환 -임진왜란 평민의병 諸沫의 일화를 중심으로-',
    summary:
      '임진왜란 평민 의병 제말의 일화를 사례로 삼아, 구전·구연되던 야담의 현장성이 어떻게 문헌 기록인 서사잡록으로 정착·전환되었는지 실증적으로 추적한 논문입니다.',
    excerptText: '',
    tags: ['야담구연', '서사잡록', '임진왜란', '제말', 'KCI'],
    externalUrl: 'https://www.kci.go.kr/kciportal/main.kci',
    linkLabel: 'KCI에서 논문 검색·열람',
    dateString: '2017-09-01',
  },
]

export const SAMPLE_MATERIALS = [
  ...VERIFIED_KOREAN_YADAM_PAPERS,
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
    tags: ['디지털아카이브', '원문DB', '이본대조'],
    externalUrl: 'https://db.itkc.or.kr/',
    linkLabel: '한국고전종합DB 바로가기',
    dateString: '2025-01-10',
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
