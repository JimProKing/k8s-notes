BOOK.add({
  no: 11, part: "쿠버네티스",
  title: "쿠버네티스 아키텍처",
  short: "아키텍처",
  one: "모든 길은 kube-apiserver로 통하고, etcd에 기록되고, 컨트롤러가 맞춘다",
  terms: {
    title: "이 장의 용어",
    items: [
      ["컨트롤 플레인 (마스터)", "클러스터의 두뇌. 결정 · 기록 · 관리 담당. 책은 '마스터'라고 부름"],
      ["노드 (워커)", "실제로 파드가 도는 서버. 옛 이름 '미니언'"],
      ["kube-apiserver", "==모든 요청의 관문==. 인증 · 검증 후 etcd에 기록. 컴포넌트끼리도 여길 거쳐 대화"],
      ["etcd", "클러스터 상태를 저장하는 분산 키-값 저장소. ==apiserver만 접근=="],
      ["kube-scheduler", "새 파드를 ==어느 노드에== 둘지 결정"],
      ["kube-controller-manager", "디플로이먼트 · 레플리카세트 · 노드 등 ==컨트롤러들을 실행=="],
      ["kubelet", "노드마다 하나. 할당된 파드의 컨테이너를 런타임에 시켜 띄우고 상태 보고"],
      ["kube-proxy", "노드마다 하나. 서비스 → 파드로 가는 네트워크 규칙 (iptables 등) 관리"],
      ["애드온", "DNS (CoreDNS) · 대시보드 · 모니터링 · 네트워크 플러그인 (CNI) 등"],
    ],
  },
  cards: [
    {
      id: "11-overview", sec: "입문 §4.1~4.2 · 15단계 1장 §1.5 · §3.1", title: "컨트롤 플레인과 노드",
      fig: { h: 290, alt: "컨트롤 플레인의 apiserver를 중심으로 etcd, scheduler, controller-manager가 있고 노드마다 kubelet, kube-proxy, 컨테이너 런타임이 있다", f: k => [
        k.box(20, 20, 330, 250, "", { fill: "orange" }), k.text(34, 42, "컨트롤 플레인 (마스터)", { bold: true, size: 14 }),
        k.box(100, 110, 170, 54, "kube-apiserver", { mono: true, fill: "yellow", bold: true, size: 13 }),
        k.box(40, 196, 120, 50, "etcd", { mono: true, fill: "paper", size: 13, sub: "상태 저장" }),
        k.box(40, 56, 140, 42, "scheduler", { mono: true, size: 12 }),
        k.box(196, 56, 140, 42, "controller-\nmanager", { mono: true, size: 12 }),
        k.box(196, 196, 140, 50, "cloud-controller", { mono: true, size: 11, dash: true }),
        k.arrow(130, 164, 110, 194, { both: true }), k.arrow(130, 100, 150, 108, { both: true }), k.arrow(250, 100, 230, 108, { both: true }),
        k.box(420, 20, 320, 120, "", { fill: "mint" }), k.text(432, 40, "노드 1", { bold: true, size: 13 }),
        k.box(436, 52, 130, 34, "kubelet", { mono: true, size: 12, fill: "yellow" }), k.box(580, 52, 146, 34, "kube-proxy", { mono: true, size: 12 }),
        k.box(436, 94, 130, 34, "런타임", { size: 12 }), k.box(580, 94, 68, 34, "파드", { size: 12, fill: "yellow" }), k.box(656, 94, 70, 34, "파드", { size: 12, fill: "yellow" }),
        k.box(420, 150, 320, 120, "", { fill: "mint" }), k.text(432, 170, "노드 2", { bold: true, size: 13 }),
        k.box(436, 182, 130, 34, "kubelet", { mono: true, size: 12, fill: "yellow" }), k.box(580, 182, 146, 34, "kube-proxy", { mono: true, size: 12 }),
        k.box(436, 224, 130, 34, "런타임", { size: 12 }), k.box(580, 224, 146, 34, "파드", { size: 12, fill: "yellow" }),
        k.arrow(272, 128, 432, 70, { both: true }), k.arrow(272, 146, 432, 198, { both: true }),
        k.red(286, 284, "모든 통신은 apiserver를 거친다", { size: 17 }),
      ] },
      pts: [
        "· ==컨트롤 플레인==: apiserver · etcd · scheduler · controller-manager (+ 클라우드면 cloud-controller-manager)",
        "· ==노드==: kubelet · kube-proxy · 컨테이너 런타임 → 실제 파드 대부분은 노드에서 실행",
        "· 컴포넌트끼리 직접 대화 X → ==kube-apiserver를 중심==으로 정보를 주고받음",
        "· etcd에는 apiserver만 접근 → etcd가 클러스터의 '진실의 원천'. 백업 대상 1순위",
        "· 관리 컴포넌트 자체도 컨테이너로 돎 (스태틱 파드, 13장)",
      ],
      end: "*결국, apiserver는 허브, etcd는 장부, 나머지는 장부를 보고 일하는 직원",
    },
    {
      id: "11-apply-sequence", sec: "입문 §4.2 · 15단계 1장 §3.3", title: "kubectl apply 하면 일어나는 일",
      fig: { h: 268, alt: "kubectl이 apiserver에 보내면 etcd에 기록되고, 컨트롤러가 파드를 만들고, 스케줄러가 노드를 정하고, kubelet이 컨테이너를 띄운다", f: k => {
        const cols = [["kubectl", 60], ["apiserver", 180], ["etcd", 300], ["컨트롤러", 420], ["스케줄러", 540], ["kubelet", 670]];
        const o = cols.map(([t, x]) => k.box(x - 52, 10, 104, 30, t, { mono: /[a-z]/.test(t), size: 12, fill: t === "apiserver" ? "yellow" : "mint" }) + k.line(x, 42, x, 258, { dash: true, color: "faint" }));
        const m = (y, a, b, t, c) => b === 296
          ? k.arrow(a, y, b, y) + k.text(308, y, t, { size: 11, color: "muted" })
          : k.arrow(a, y, b, y, { label: t, ls: 11, color: c || "ink", lc: c ? c : "muted" });
        o.push(m(62, 60, 176, "① 디플로이먼트 매니페스트"), m(84, 184, 296, "② 저장"),
          m(112, 416, 184, "③ 감시(watch) → 새 디플로이먼트!", "teal"), m(134, 184, 296, "④ 파드 객체 기록 (노드 미정)"),
          m(162, 536, 184, "⑤ 노드 없는 파드 → 노드2로", "teal"), m(184, 184, 296, "⑥ 파드.nodeName=노드2"),
          m(212, 666, 184, "⑦ 내 노드 파드 발견", "teal"));
        o.push(k.box(600, 226, 140, 30, "⑧ 런타임 → 컨테이너", { size: 11, fill: "orange" }));
        return o;
      } },
      pts: [
        "· 누구도 \"노드2에 컨테이너 띄워\"라고 ==직접 명령하지 않음== → 각자 apiserver를 ==감시(watch)==하다가 자기 일을 함",
        "· 컨트롤러: 디플로이먼트 → 레플리카세트 → 파드 객체 생성 (14장)",
        "· 스케줄러: 파드의 노드만 정해서 기록 / 실제 실행은 kubelet",
        "· kubelet은 결과 (Running · 실패)를 다시 apiserver로 보고 → `kubectl get pods` 에 보임",
      ],
      end: "*결국, 쿠버네티스 = 장부(etcd)를 보며 각자 일하는 컨트롤러들의 협업",
    },
    {
      id: "11-objects-controllers", sec: "입문 §4.3 · 15단계 1장 §3.2~3.3", title: "오브젝트와 컨트롤러",
      fig: { h: 240, alt: "기본 오브젝트는 파드, 서비스, 볼륨, 네임스페이스이고 컨트롤러는 디플로이먼트, 데몬세트, 스테이트풀세트, 잡 등이다", f: k => [
        k.box(20, 20, 340, 200, "", { fill: "yellow" }), k.text(34, 42, "오브젝트 (상태를 담은 기록)", { bold: true, size: 14 }),
        k.box(40, 60, 140, 40, "파드", { size: 14 }), k.box(200, 60, 140, 40, "서비스", { size: 14 }),
        k.box(40, 110, 140, 40, "볼륨 (PV · PVC)", { size: 13 }), k.box(200, 110, 140, 40, "네임스페이스", { size: 14 }),
        k.box(40, 160, 140, 40, "컨피그맵 · 시크릿", { size: 12 }), k.box(200, 160, 140, 40, "인그레스 …", { size: 14 }),
        k.box(400, 20, 340, 200, "", { fill: "mint" }), k.text(414, 42, "컨트롤러 (파드를 관리)", { bold: true, size: 14 }),
        k.box(420, 60, 140, 40, "디플로이먼트", { size: 14 }), k.box(580, 60, 140, 40, "레플리카세트", { size: 14 }),
        k.box(420, 110, 140, 40, "스테이트풀세트", { size: 14 }), k.box(580, 110, 140, 40, "데몬세트", { size: 14 }),
        k.box(420, 160, 140, 40, "잡", { size: 14 }), k.box(580, 160, 140, 40, "크론잡", { size: 14 }),
      ] },
      pts: [
        "· ==오브젝트==: 쿠버네티스에 기록되는 '무엇'. 파드 · 서비스 · 볼륨 · 네임스페이스 …",
        "· ==컨트롤러==: 파드를 원하는 상태로 관리하는 오브젝트 → 워크로드 성격에 맞춰 고름 (18장)",
        "· 15단계: 주요 오브젝트 세 가지 = ==파드 · 서비스 · 컨트롤러==",
        "  · 파드 = 컨테이너 실행 단위, 서비스 = 요청을 파드 그룹에 분산, 컨트롤러 = 파드 개수 · 수명 관리",
        "· CNCF 순정 쿠버네티스가 기본, 클라우드 업체가 기능을 덧붙이기도 함",
      ],
      end: "*결국, 오브젝트는 명사, 컨트롤러는 그 명사를 지키는 경비원",
    },
    {
      id: "11-addons", sec: "입문 §4.2.3 · 15단계 1장 §3.1", title: "애드온",
      fig: { h: 196, alt: "CNI 네트워크, CoreDNS, 대시보드, 메트릭 서버, 로깅 같은 애드온이 클러스터 기능을 보탠다", f: k => [
        k.box(240, 70, 280, 56, "기본 컴포넌트", { fill: "yellow", bold: true }),
        k.box(20, 20, 190, 44, "네트워크 (CNI)", { fill: "mint", size: 13, sub: "플라넬 · 칼리코" }),
        k.box(20, 132, 190, 44, "DNS", { fill: "mint", size: 13, sub: "CoreDNS" }),
        k.box(550, 20, 190, 44, "대시보드", { fill: "mint", size: 13, sub: "웹 UI" }),
        k.box(550, 132, 190, 44, "모니터링 · 로깅", { fill: "mint", size: 13, sub: "metrics-server · 플루언트디" }),
        k.box(285, 140, 190, 44, "인그레스 컨트롤러", { fill: "mint", size: 13 }),
        k.arrow(212, 42, 236, 80), k.arrow(212, 154, 236, 118), k.arrow(548, 42, 524, 80), k.arrow(548, 154, 524, 118), k.arrow(380, 138, 380, 130),
      ] },
      pts: [
        "· ==CNI 플러그인== 없으면 파드끼리 통신이 안 됨 → 사실상 필수 (22장)",
        "· ==CoreDNS==: 서비스 이름 → IP 해석. 이것 덕에 이름으로 접속 (22장)",
        "· 대시보드 · 메트릭 서버 · 로깅 수집기 → 23장",
      ],
      end: "*결국, 순정 쿠버네티스 + 애드온 = 쓸 수 있는 클러스터",
    },
  ],
});
