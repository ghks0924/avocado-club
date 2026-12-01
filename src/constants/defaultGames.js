export const DEFAULT_GAMES = [
  { id: 'g1', name: '티츄', genre: '카드 / 트릭테이킹', desc: '파트너와 협력하여 패 조합을 기획하고 손패를 가장 먼저 털어내는 팀 대항 카드 게임', playersRange: '4', bestPlayers: '4', owner: '계환', note: '' },
  { id: 'g2', name: '텔레스트레이션', genre: '파티 / 공감', desc: '제시된 단어를 그림으로 그려 전달하며 예상치 못한 오답으로 웃음을 자아내는 드로잉 릴레이 게임', playersRange: '4~8', bestPlayers: '6~8', owner: '효진, 계환', note: '' },
  { id: 'g3', name: '렉시오', genre: '카드 / 트릭테이킹', desc: '포커의 족보 조합을 활용해 타일을 효율적으로 털어내며 점수를 겨루는 손맛이 있는 게임', playersRange: '3~5', bestPlayers: '5', owner: '효진', note: '' },
  { id: 'g4', name: '라스베가스', genre: '운 / 베팅', desc: '각 카지노 판에 주사위를 분배해 다수결 원칙으로 돈을 쟁취하는 고도의 눈치 싸움 주사위 게임', playersRange: '2~5', bestPlayers: '4~5', owner: '효진, 계환', note: '' },
  { id: 'g5', name: '루미큐브', genre: '셋 컬렉션 / 퍼즐', desc: '숫자의 규칙적인 조합을 맞추어 바닥의 타일들과 재배치하며 패를 가장 먼저 비우는 클래식 게임', playersRange: '2~4', bestPlayers: '3~4', owner: '선화', note: '' },
  { id: 'g6', name: '갱스터', genre: '추리 / 정체은닉', desc: '은밀히 정체를 숨긴 마피아와 시민 세력 간의 음모와 사기극을 다루는 고도의 심리 블러핑 게임', playersRange: '3~6', bestPlayers: '5~6', owner: '계환', note: '' },
  { id: 'g7', name: '노땡스', genre: '운 / 베팅', desc: '벌점 카드를 거부하기 위해 칩을 지출할 것인지, 칩을 모아 카드를 인수할 것인지 겨루는 절제력 게임', playersRange: '3~7', bestPlayers: '5~6', owner: '계환', note: '' },
  { id: 'g8', name: '로보77', genre: '운 / 베팅', desc: '카드를 제출하며 누적 합산을 더해가되, 특정 숫자 및 최종 77을 넘지 않도록 생명을 지키는 카드 게임', playersRange: '2~8', bestPlayers: '4~6', owner: '효진, 선화', note: '' },
  { id: 'g9', name: '딕싯', genre: '파티 / 공감', desc: '추상적이고 몽환적인 일러스트 카드를 보고 다각도의 연상 힌트를 제공해 공감대를 형성하는 감성 게임', playersRange: '3~6', bestPlayers: '5~6', owner: '효진', note: '' },
  { id: 'g10', name: '요트다이스', genre: '추상전략', desc: '5개의 주사위를 3번까지 굴려 최적의 족보를 완성하고 점수판을 채워 고득점을 노리는 전략 게임', playersRange: '1~6', bestPlayers: '2~4', owner: '계환', note: '' },
  { id: 'g11', name: '핸즈업', genre: '행동 / 반응', desc: '제시된 카드와 완벽히 일치하는 손동작을 가장 빠르게 취해 꼴찌를 피하는 순발력 피지컬 게임', playersRange: '2~8', bestPlayers: '4~8', owner: '선화', note: '' },
  { id: 'g12', name: '사보타지', genre: '추리 / 정체은닉', desc: '금광을 개척하려는 정직한 광부와 이를 방해하며 길을 끊는 방해꾼의 꼬리 잡기 정체은닉 협력 게임', playersRange: '3~10', bestPlayers: '6~8', owner: '계환', note: '' },
  { id: 'g13', name: '아발론', genre: '추리 / 정체은닉', desc: '원정대 내에 잠입한 악의 세력을 토론과 투표로 가려내며 임무를 완수하려는 정통 마피아식 심리 추리 게임', playersRange: '5~10', bestPlayers: '7~8', owner: '효진', note: '' },
  { id: 'g14', name: '타코캣고트치즈피자', genre: '행동 / 반응', desc: '순서대로 단어를 외치며 그림과 일치하는 찰나에 중앙 카드를 손으로 먼저 타격하는 반사 신경 게임', playersRange: '2~8', bestPlayers: '5~8', owner: '계환', note: '' },
  { id: 'g15', name: '카멜업', genre: '운 / 베팅', desc: '피라미드에서 무작위로 전진하는 낙타들의 이동 경로와 순위를 예측해 영리하게 자산을 투자하는 베팅 레이싱', playersRange: '2~8', bestPlayers: '5~6', owner: '선화', note: '' },
  { id: 'g16', name: '코드네임', genre: '추리 / 정체은닉', desc: '스파이 마스터가 던지는 함축적인 한 단어의 연상 힌트를 해석해 암살자를 피해 아군 요원을 찾아내는 단어 추리', playersRange: '2~8', bestPlayers: '4,6,8', owner: '효진', note: '' },
  { id: 'g17', name: '뱅', genre: '추리 / 정체은닉', desc: '보안관과 부관, 무법자, 배신자로 나뉘어 총기 사거리를 조율하고 상대를 저격하는 정통 서부극 총싸움', playersRange: '4~7', bestPlayers: '5~7', owner: '준호', note: '2시간 필요' },
  { id: 'g18', name: '웨이브렝스', genre: '파티 / 공감', desc: '극단적인 양자 기준값 사이에서 팀원의 주파수 힌트가 가리키는 정확한 좌표를 토론으로 유추하는 독창적 소통 게임', playersRange: '2~12', bestPlayers: '6인 이상', owner: 'Y', note: '어플로 바로 가능' },
  { id: 'g19', name: '우봉고', genre: '셋 컬렉션 / 퍼즐', desc: '지정된 모양 조각들을 개인 퍼즐 판에 가장 신속하게 맞춘 뒤 소리쳐 보석을 획득하는 실시간 퍼즐 게임', playersRange: '1~4', bestPlayers: '3~4', owner: '효진', note: '5인도 되더라는' },
  { id: 'g20', name: '디셉션', genre: '추리 / 정체은닉', desc: '수사팀 내부에 암약하는 범인이 남긴 흉기와 단서를 법의학자의 모호한 힌트로 유추해내는 심리 수사극 게임', playersRange: '4~12', bestPlayers: '6~8', owner: 'N', note: '' },
  { id: 'g21', name: '시타델', genre: '전략', desc: '특수 인물들의 직업 권능을 비밀리에 드래프트하여 자금을 징수하고 고유한 건물을 중축해가는 전략 게임', playersRange: '2~8', bestPlayers: '4~6', owner: '효진', note: '2시간 필요' },
  { id: 'g22', name: '달무티', genre: '카드 / 트릭테이킹', desc: '카드를 빠르게 소모해 다음 세대의 권력을 세습하는 불평등 신분 제도 테마의 왁자지껄한 카드 게임', playersRange: '4~8', bestPlayers: '8', owner: '계환', note: '' },
  { id: 'g23', name: '스컬킹', genre: '카드 / 트릭테이킹', desc: '매 라운드 자신이 획득할 수 있는 정확한 승리 판수를 선언하고 이를 정확히 맞추어 점수를 쓸어 담는 고도 전략 카드 게임', playersRange: '2~6', bestPlayers: '6', owner: '보경', note: '21년 신판은 최대 8인' },
  { id: 'g24', name: '너도나도', genre: '파티 / 공감', desc: '출제 단어를 중심으로 모두가 연상하는 보편적인 키워드들을 적어 다수와 공감할수록 득점하는 정겨운 파티 게임', playersRange: '3~12', bestPlayers: '10', owner: '', note: '' },
];

export const GENRE_OPTIONS = [
  { value: '전략', label: '전략 (Strategy / Eurogame)' },
  { value: '카드 / 트릭테이킹', label: '카드 / 트릭테이킹 (Card / Trick-taking)' },
  { value: '파티 / 공감', label: '파티 / 공감 (Party)' },
  { value: '추리 / 정체은닉', label: '추리 / 정체은닉 (Deduction / Bluffing)' },
  { value: '셋 컬렉션 / 퍼즐', label: '셋 컬렉션 / 퍼즐 (Set Collection / Puzzle)' },
  { value: '운 / 베팅', label: '운 / 베팅 (Push Your Luck / Betting)' },
  { value: '추상전략', label: '추상전략 (Abstract Strategy)' },
  { value: '행동 / 반응', label: '행동 / 반응 (Dexterity / Reaction)' },
];

export const GENRE_GUIDES = [
  {
    title: '1. 전략 (Strategy / Eurogame)',
    desc: '플레이어의 기획력과 한정된 자원의 효율적 배분을 중시합니다. 유로게임(Eurogame)이란 플레이어 간의 직접적인 파괴적 간섭 없이 정해진 환경 속에서 최적의 효율을 겨루는 현대식 유럽 개발 경향을 명명합니다.',
  },
  {
    title: '2. 카드 / 트릭테이킹 (Card / Trick-taking)',
    desc: '보유한 카드의 족보와 규칙에 따른 순서 다툼을 펼칩니다. 트릭테이킹(Trick-taking)은 각 부원이 한 장씩 제시한 카드 중 규칙상 가장 가치가 높은 카드를 제출한 인원이 해당 판의 결과물(트릭)을 독점하는 규칙 구조를 뜻합니다.',
  },
  {
    title: '3. 파티 / 공감 (Party)',
    desc: '직관적이고 단순한 규칙 하에 많은 참가자들이 웃으며 의사소통을 나누는 교류 지향 목적의 게임군입니다.',
  },
  {
    title: '4. 추리 / 정체은닉 (Deduction / Bluffing)',
    desc: '특정 단서를 추적해 진실을 밝히거나 각자의 숨겨진 직책을 속여 넘기는 게임입니다. 블러핑(Bluffing)은 본인의 실제 상황을 숨기고 의도적인 허세나 속임수로 아군의 유리함을 선점하는 전략 행위를 일컫습니다.',
  },
  {
    title: '5. 셋 컬렉션 / 퍼즐 (Set Collection / Puzzle)',
    desc: '타일이나 토큰을 조건에 알맞게 맞추어 나갑니다. 셋 컬렉션(Set Collection)은 유사 분류 혹은 짝을 맞추어 정해진 세트 요구치를 완성했을 때 추가적인 다득점을 얻는 방식입니다.',
  },
  {
    title: '6. 운 / 베팅 (Push Your Luck / Betting)',
    desc: '확률에 도전하거나 결과를 예견해 재화를 투자합니다. 푸시 유어 럭(Push Your Luck)은 위험 요소를 감수하고 자발적으로 주사위나 카드를 추가로 굴릴지, 혹은 안전지대에서 수확을 확정 지을지 심리를 자극하는 구조입니다.',
  },
  {
    title: '7. 추상전략 (Abstract Strategy)',
    desc: '바둑이나 체스처럼 불확실한 무작위 요소를 완전히 거부한 채 오직 투명하게 오픈된 규칙 안에서의 완전 정보 수싸움을 겨루는 클래식 장르입니다.',
  },
  {
    title: '8. 행동 / 반응 (Dexterity / Reaction)',
    desc: '물리적인 반사 신경, 손재주, 민첩성 및 상황 파악 순간 속도 등 신체 협응 능력을 적극 활용하는 역동적인 방식입니다.',
  },
];
