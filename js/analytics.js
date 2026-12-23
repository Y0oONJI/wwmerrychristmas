// ── 방문 통계 (Amplitude) ── 모든 페이지에서 불러와요
// 아래 AMPLITUDE_KEY 에 앰플리튜드 API 키를 넣으면 켜져요. 비워두면 아무것도 안 해요.
// (API 키는 원래 웹페이지에 들어가는 공개용 키라서 코드에 적어도 괜찮아요. Secret Key 는 절대 넣지 마세요)
//
// 지키는 것
//  - 카드에 쓴 글·이름은 절대 안 보내요: 주소의 #d=... / ?d=...(카드 내용), ?to=...(예전 답장 링크의 이름) 부분은 지우고 보내요
//  - 클릭한 글자·입력한 글자를 자동으로 모으는 기능은 꺼요 (편지 내용이 섞일 수 있어서)
//  - 내 컴퓨터에서 작업할 때는 기록하지 않아요 (통계가 섞이지 않게)
const AMPLITUDE_KEY = "8748d3ed2b13d765457b2577805ba2c5";
// 앰플리튜드 프로그램은 외부 서버(CDN)에서 받지 않고 우리 사이트에 둔 파일을 써요 (js/vendor)
// — 외부 파일이 바뀌거나 해킹돼도 카드 내용(주소의 # 뒤)을 읽을 수 없게. 버전을 올릴 땐 같은 이름 규칙으로 새로 받아 넣어요
const AMPLITUDE_SDK = "/js/vendor/amplitude-analytics-browser-2.55.0.min.js";

// 버튼 기록 — 다른 파일에서 track("Card Made", { work_no: 3 }) 처럼 불러요.
// ⚠️ 작품 번호 같은 숫자만 넣어요. 이름·메시지·링크는 절대 넣지 마세요.
// 통계가 꺼져 있으면(키가 없거나 내 컴퓨터) 아무 일도 안 해요. 준비되기 전에 누른 건 모아뒀다가 보내요.
const trackQueue = [];
function track(name, props) {
  if (window.amplitude && window.amplitude.track && trackReady) window.amplitude.track(name, props);
  else trackQueue.push([name, props]);
}
let trackReady = false;

(() => {
  if (!AMPLITUDE_KEY) return;
  const isLocal = location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(location.hostname);
  if (isLocal) return;

  // 주소 속 #d=... / ?d=...(카드 내용), #to=... / ?to=...(이름) 지우기 — 다른 값(?w=3 같은)은 그대로 둬요
  const stripCard = s => s
    .replace(/#.*$/, h => (/[#&](d|to)=/.test(h) ? "" : h)) // # 뒤에 카드 내용·이름이 있으면 # 뒤를 통째로
    .replace(/\?[^#]*/, q => {
      const kept = q.slice(1).split("&").filter(p => !/^(d|to)=/.test(p));
      return kept.length ? "?" + kept.join("&") : "";
    });
  // 이벤트 안의 모든 글자를 훑어서 지워요 (페이지 주소, 이전 페이지 주소, 유입 경로 등 어디에 있든)
  const scrub = v => {
    if (typeof v === "string") return /[?&#](d|to)=/.test(v) ? stripCard(v) : v;
    if (Array.isArray(v)) return v.map(scrub);
    if (v && typeof v === "object") { for (const k in v) v[k] = scrub(v[k]); }
    return v;
  };

  const sdk = document.createElement("script");
  sdk.src = AMPLITUDE_SDK;
  sdk.async = true;
  sdk.onload = () => {
    const amp = window.amplitude;
    if (!amp) return;
    // 지우개 — 앰플리튜드 기능들이 붙인 주소에서 카드 내용·이름을 지워요.
    // 지우개는 등록한 순서대로 돌아서, 준비 전(가장 먼저)과 준비 후(가장 나중) 두 번 걸어요.
    // 그래야 어떤 기능이 언제 주소를 붙이든 보내기 직전에 한 번 더 지워져요.
    const eraser = name => ({
      name, type: "enrichment",
      execute: async event => {
        scrub(event.event_properties);
        scrub(event.user_properties);
        return event;
      },
    });
    amp.add(eraser("strip-card-content-first"));
    const started = amp.init(AMPLITUDE_KEY, {
      fetchRemoteConfig: false,      // 앰플리튜드 화면에서 설정을 바꿔도 여기 설정대로만 동작하게
      autocapture: {
        pageViews: true,             // 어떤 페이지를 봤는지
        pageUrlEnrichment: false,    // 모든 기록에 전체 주소 붙이기 — 꺼요 (카드 페이지 주소에 카드 내용이 들어 있어서)
        sessions: true,              // 방문 시작·끝
        attribution: true,           // 어디서 들어왔는지 (인스타, 카톡 등)
        formInteractions: false,     // 입력칸 기록 — 꺼요 (편지 쓰는 칸)
        elementInteractions: false,  // 클릭한 글자 기록 — 꺼요 (편지 내용이 섞일 수 있어요)
        fileDownloads: false,
        frustrationInteractions: false,
        webVitals: false,
        networkTracking: false,
      },
    });
    started.promise.then(() => amp.add(eraser("strip-card-content-last")));
    trackReady = true;
    trackQueue.splice(0).forEach(([name, props]) => amp.track(name, props)); // 모아둔 것 보내기
  };
  document.head.appendChild(sdk);
})();
