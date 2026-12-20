import { useSyncExternalStore } from "react";
import { Link } from "react-router";
import { Icon } from "./Icon.jsx";
import styles from "./PortfolioPage.module.css";

const repositoryUrl = "https://github.com/Starboi27/villa-guard";
const wideScreen = "(min-width: 1024px)";
const subscribe = (onChange) => {
  const query = window.matchMedia(wideScreen);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const isWide = () => window.matchMedia(wideScreen).matches;

const facts = [
  ["이름", "이창현"],
  ["역할", "프론트엔드"],
  ["팀", "5명 (AI 2 · 백엔드 2 · 프론트엔드 1)"],
  ["기간", "2026년 10월 – 12월"],
];

const work = [
  ["주민 웹", "로그인, 홈, 알림 내역, 이벤트 상세와 응답, 오탐 신고, 텔레그램 설정. 휴대폰 화면 기준으로 만들었습니다."],
  ["운영자 웹", "카메라 화면 위 감시영역 지정, 이벤트 조회, 오탐 신고 판정. PC 화면 기준으로 만들었습니다."],
  ["화면 설계", "화면 정의서와 클릭해 볼 수 있는 프로토타입을 먼저 만들고, 피드백을 반영한 뒤 구현했습니다."],
];

const cases = [
  {
    title: "홈과 목록의 응답 대기 건수를 같은 기준으로",
    problem: "홈에는 응답이 필요한 알림 수가, 목록에는 그 알림들이 나옵니다. 두 화면이 따로 계산하면 숫자가 어긋날 수 있습니다.",
    solution: "홈 API에 응답 대기 알림을, 목록 API에 미응답 필터를 추가하고 백엔드에서 같은 조건을 함께 쓰게 했습니다.",
    result: "홈의 건수와 ‘더보기’로 열리는 목록의 전체 건수가 일치합니다.",
  },
  {
    title: "알림 링크로 들어와도 보던 이벤트로",
    problem: "텔레그램 알림을 눌렀는데 로그인이 풀려 있으면, 로그인한 뒤 어떤 알림이었는지 다시 찾아야 합니다.",
    solution: "들어온 주소를 기억했다가 로그인 후 돌려보냅니다. 정해 둔 주소 형식만 허용해 엉뚱한 곳으로는 이동하지 않습니다.",
    result: "알림 링크, 로그인, 이벤트 상세가 끊기지 않고 이어집니다.",
  },
  {
    title: "서버 없이도 볼 수 있는 데모",
    problem: "팀 서버는 HTTP라서 HTTPS로 배포한 이 사이트에서는 브라우저가 API 요청을 막습니다.",
    solution: "API 호출 부분만 샘플 데이터로 바꿔 끼우고, 새 알림 확인과 텔레그램 연결 과정도 같은 화면에서 재현했습니다.",
    result: "실제 서비스와 같은 화면 코드가 서버 없이 동작합니다.",
  },
];

const stack = ["React 19", "React Router", "Vite", "CSS Modules", "Tailwind CSS", "React Aria"];

export const PortfolioPage = () => {
  const wide = useSyncExternalStore(subscribe, isWide);

  return (
    <div className={styles.layout}>
      <main className={styles.intro}>
        <header>
          <p className={styles.brand}>
            <img src={`${import.meta.env.BASE_URL}favicon.svg`} width={32} height={32} alt="" />
            VILLA-GUARD
          </p>
          <h1>침입이 의심될 때만, 그 집에만 알립니다</h1>
          <p className={styles.lead}>
            빌라 현관 앞 CCTV에서 AI가 침입 시도를 찾아 해당 세대에 텔레그램으로 알리는 서비스입니다.
            주민은 웹에서 상황을 확인해 응답하고, 잘못된 알림은 신고합니다.
          </p>
          <dl className={styles.facts}>
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.actions}>
            {!wide && (
              <Link to="/home" className={styles.primary}>
                데모 보기
                <Icon name="chevron" size={16} />
              </Link>
            )}
            <a href={repositoryUrl} target="_blank" rel="noopener noreferrer" className={wide ? styles.primary : styles.secondary}>
              GitHub 코드 보기
            </a>
          </div>
        </header>

        <section aria-labelledby="work-title">
          <h2 id="work-title">직접 만든 부분</h2>
          <dl className={styles.work}>
            {work.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="cases-title">
          <h2 id="cases-title">해결한 문제</h2>
          {cases.map(({ title, problem, solution, result }) => (
            <article key={title} className={styles.case}>
              <h3>{title}</h3>
              <dl>
                <div><dt>문제</dt><dd>{problem}</dd></div>
                <div><dt>해결</dt><dd>{solution}</dd></div>
                <div className={styles.result}><dt>결과</dt><dd>{result}</dd></div>
              </dl>
            </article>
          ))}
        </section>

        <section aria-labelledby="stack-title">
          <h2 id="stack-title">사용 기술</h2>
          <ul className={styles.stack}>
            {stack.map((name) => <li key={name}>{name}</li>)}
          </ul>
          <p className={styles.note}>
            AI 모델, 백엔드, 배포 서버는 다른 팀원이 맡았습니다.
          </p>
        </section>
      </main>

      {wide && (
        <aside className={styles.demo} aria-label="주민 웹 데모">
          <iframe className={styles.phone} src="/home" title="VILLA-GUARD 주민 웹" />
          <p>샘플 데이터로 동작합니다. 직접 눌러 보세요.</p>
        </aside>
      )}
    </div>
  );
};
