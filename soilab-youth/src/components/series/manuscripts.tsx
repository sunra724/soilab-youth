import type { ReactNode } from 'react';
import styles from './manuscripts.module.css';

// Static rich copies preserve tables and inline links. The archive's plain text also serves the RSS feed.
export const formattedManuscripts: Partial<Record<string, ReactNode>> = {
  Y26: (
    <div className={styles.article}>
      <p>소이랩은 <a href="/series/youth-local-ties/8">연재 8편</a>에서 퇴근 후 저녁에 잠깐 보자고 연락할 사람이 있는 일상을 이야기했습니다. 그때 미처 묻지 못한 게 있습니다.</p>
      <p><strong>반가운 연락을 받고도 이번 달 통장 잔액부터 확인해야 한다면 어떨까요?</strong></p>
      <p>평일 저녁, 무료 독서 모임에 처음 나갔다고 상상해 봅시다. 책 이야기가 끝나자 누군가 근처에서 저녁을 먹자고 합니다. 이제야 옆 사람과 말문이 트였는데, 밥값이 마음에 걸립니다. 오늘은 먼저 가겠다고 인사하고 나옵니다.</p>
      <p>다음 주에 읽을 책은 모임 공지에 올라옵니다. 그런데 다음 주말에 같이 서점에 가자는 이야기는 그날 저녁 식탁에서만 오갔다면요?</p>
      <h3>울산 청년의 이야기에서 대구의 독서 모임을 떠올린 이유</h3>
      <p>더나은미래와 청년재단이 함께 기획한 <a href="https://futurechosun.com/archives/169585" rel="noopener noreferrer" target="_blank">「대기업 다녀도 떠나는 울산, 월급 포기하고 가는 제주…청년 정주의 조건은?」</a>(2026. 12. 18.)에는 울산에서 현대자동차 기술직으로 일하는 청년이 등장합니다. 직장에 만족하고 집도 구했지만, 울산을 떠날 생각을 늘 한다고 합니다. 보고 싶던 공연을 보러 부산까지 다녀왔고, 함께 책을 읽고 이야기할 사람을 찾기도 어려웠습니다.</p>
      <p>이 청년의 이야기를 읽으며 대구에서 독서 모임을 여는 사람의 입장이 되어 봤습니다. 함께 읽을 사람을 모으고 무료로 쓸 공간까지 구했다면, 이제 누구나 올 수 있을까요?</p>
      <p>인천연구원이 2024년 하반기 지역별고용조사를 분석한 <a href="https://www.ii.re.kr/storage/report/BB0000046310.pdf#page=29" rel="noopener noreferrer" target="_blank">보고서의 표 2-8</a>(본문 17쪽, PDF 29쪽)을 보면 대구의 월평균 임금은 울산보다 18~29세에서 27만 원, 30~39세에서 40만 원 낮았습니다.</p>
      <p><strong>연령별 월평균 임금</strong> (만 원)</p>
      <table aria-label="대구와 울산의 연령별 월평균 임금 비교, 단위 만 원">
      <thead>
      <tr>
      <th scope="col">연령</th>
      <th scope="col">대구</th>
      <th scope="col">울산</th>
      <th scope="col">차이</th>
      </tr>
      </thead>
      <tbody>
      <tr>
      <th scope="row">18~29세</th>
      <td>221</td>
      <td>248</td>
      <td>27</td>
      </tr>
      <tr>
      <th scope="row">30~39세</th>
      <td>306</td>
      <td>346</td>
      <td>40</td>
      </tr>
      </tbody>
      </table>
      <p><em><a href="https://mods.go.kr/boardDownload.es?bid=12030&amp;list_no=428812&amp;seq=1#page=72" rel="noopener noreferrer" target="_blank">지역별고용조사</a>에서는 임금근로자에게 최근 3개월간의 월평균 임금을 묻습니다.</em></p>
      <p>월급에서 집세와 생활비를 빼고 얼마가 남는지는 사람마다 다릅니다. 도시별 평균만 보고 누가 모임에 나갈 형편인지 알기는 어렵습니다. 그래서 대구 청년들에게 직접 이유를 물은 조사를 찾아봤습니다.</p>
      <h3>대구 청년들이 여가를 충분히 누리지 못하는 이유</h3>
      <p><a href="https://council.daegu.go.kr/attach/bbs/policy/60a4a6e13229822b9d85778d4c20642f.pdf#page=80" rel="noopener noreferrer" target="_blank">대구광역시의회 정책연구</a>(본문 63~64쪽, PDF 79~80쪽)에서는 2023년 9월 대구에 사는 청년 200명에게 문화·여가 생활이 충분하지 않은 이유를 물었습니다. 돈이 부족하다는 응답이 61.5%, 시간이 부족하다는 응답이 22.5%였습니다. 형편이 나아지면 어디에 돈을 더 쓰고 싶은지 묻자 문화·여가 생활비를 꼽은 사람이 42.0%로 가장 많았습니다.</p>
      <p>모임에 드는 돈을 직접 물어본 조사도 있습니다. 민간 구인·구직 플랫폼 <a href="https://corp.alba.co.kr/brand/MediaReportView.asp?idx=3890" rel="noopener noreferrer" target="_blank">알바천국이 2026년 6월 실시한 설문</a>에서 Z세대 응답자 601명 중 71.2%는 지난 1년간 친구를 만나거나 모임에 쓰는 돈을 줄였다고 답했습니다.</p>
      <p>두 조사로 대구에서 비용 때문에 모임을 그만둔 청년이 몇 명인지까지 알 수는 없습니다. 무엇이 발길을 멈추게 했는지 들으려면 한 번 왔다가 다시 오지 않은 사람에게도 물어야 합니다.</p>
      <h3>무료 모임의 지출 내역을 적어 봤습니다</h3>
      <p>한 달에 네 번 열리는 독서 모임을 가정해 보겠습니다. 책은 도서관에서 빌리고 참가비는 받지 않습니다. 매번 왕복 교통비로 3천 원을 쓰고, 네 번 중 두 번은 모임 사람들과 함께 저녁을 먹습니다. 밥값은 한 끼에 1만 원으로 잡았습니다.</p>
      <table aria-label="한 달에 네 번 열리는 무료 독서 모임의 월 지출 예시">
      <thead>
      <tr>
      <th scope="col">항목</th>
      <th scope="col">월 지출</th>
      </tr>
      </thead>
      <tbody>
      <tr>
      <th scope="row">참가비와 책값</th>
      <td>0원</td>
      </tr>
      <tr>
      <th scope="row">교통비 3천 원 × 4회</th>
      <td>1만 2천 원</td>
      </tr>
      <tr>
      <th scope="row">식사비 1만 원 × 2회</th>
      <td>2만 원</td>
      </tr>
      <tr>
      <th scope="row"><strong>합계</strong></th>
      <td><strong>3만 2천 원</strong></td>
      </tr>
      </tbody>
      </table>
      <p>3만 2천 원은 예시로 잡은 금액입니다. 저녁 근무를 한 번 빼야 하는 청년이라면 그날 받지 못한 일당도 따져 봐야 합니다.</p>
      <p>앞서 알바천국 설문에서 모임 관련 지출을 줄였다고 답한 사람 중 83.9%는 만나는 횟수 자체를 줄였다고 했습니다(복수응답).</p>
      <p>저녁을 함께 먹을지는 각자 정할 수 있습니다. 그런데 다음 약속까지 늘 식당에서 정해진다면, 먼저 일어서는 사람은 밥 한 끼와 함께 다음에 만날 기회도 놓칠 수 있습니다.</p>
      <h3>대구에서 이미 시작된 시도, 그리고 더 해 볼 일</h3>
      <p>대구 동구청년센터 더꿈은 2026년 1인 가구 청년과 함께하는 <a href="https://www.theggum.or.kr/sub/sub05_01.asp?bcate=&amp;board_id=1&amp;gotoPage=2&amp;idx=63&amp;mode=cont&amp;sk=&amp;snm=7&amp;srch_Flag=&amp;srch_Word=" rel="noopener noreferrer" target="_blank">‘이웃살롱’ 모집 공고</a>에 저녁 식사와 다과 제공, 자율 소모임 활동비 지원을 명시했습니다. 신청 전에 어떤 비용을 지원받을 수 있는지 알 수 있습니다.</p>
      <p>소이랩은 대구에서 청년 모임을 기획하는 동료들에게 세 가지를 제안합니다.</p>
      <ol>
      <li><strong>모집할 때 참가자가 실제로 낼 돈을 적어 봅시다.</strong> 준비물과 식사 제공 여부, 선택 활동 비용, 마치는 시각과 가까운 정류장까지 안내하면 참가자가 하루 일정과 지출을 미리 가늠할 수 있습니다. 식비와 교통비 지원이 필요하다면 기획 단계에서 예산을 검토합니다.</li>
      <li><strong>다음 약속은 모두가 함께 있을 때 정합시다.</strong> 모임의 마지막 15분을 비워 서로 인사를 나누고 다음 일정을 정합니다. 뒤풀이에서 함께할 활동을 새로 정했다면 공지방에도 알립니다.</li>
      <li><strong>다시 오기 어려웠던 이유를 물어봅시다.</strong> 후속 연락에 동의한 첫 참석자에게 한 달 뒤 짧게 묻습니다. 비용과 시간, 이동 거리, 모임의 내용이나 분위기 중 무엇이 영향을 미쳤는지, 다음에는 무엇이 달라지면 좋을지요. 답변은 선택에 맡깁니다.</li>
      </ol>
      <p>한 사람이 독서 모임에 두 번 왔다고 해서 대구에 계속 살기로 마음먹었다고 말할 수는 없습니다. 그래도 다음 모임을 준비하는 우리는 한 가지를 확인할 수 있습니다.</p>
      <p><strong>첫날 저녁을 먹지 않고 집에 간 사람도 다음 주 약속을 알고 돌아갔을까요?</strong></p>
    </div>
  ),
};
