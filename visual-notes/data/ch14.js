BOOK.add({
  no: 14, part: "쿠버네티스",
  title: "디플로이먼트",
  short: "디플로이먼트",
  one: "디플로이먼트 → 레플리카세트 → 파드. 세 겹으로 개수·버전·복구를 맡긴다",
  terms: {
    title: "이 장의 용어",
    items: [
      ["레플리카세트 (rs)", "레이블 셀렉터에 맞는 파드를 ==정해진 개수==로 유지. 레플리케이션 컨트롤러의 후속"],
      ["디플로이먼트 (deploy)", "레플리카세트를 만들고 갈아끼우며 ==버전 교체 · 롤백==까지 담당. 서버형 워크로드의 기본"],
      ["레이블 셀렉터", "`matchLabels: {app: web}` → 이 레이블 가진 파드가 내 것"],
      ["`pod-template-hash`", "디플로이먼트가 rs마다 붙이는 해시 레이블. 버전 구분용"],
      ["롤링 업데이트", "새 버전 파드를 조금씩 늘리고 옛 파드를 조금씩 줄이는 기본 전략"],
      ["`maxSurge` / `maxUnavailable`", "업데이트 중 ==초과 허용 개수== / ==부족 허용 개수== (기본 25%씩)"],
      ["리비전", "디플로이먼트의 변경 이력 번호. `rollout undo` 로 되돌림"],
      ["cordon / drain", "노드에 새 파드 금지 / 노드의 파드를 다른 노드로 쫓아내기"],
    ],
  },
  cards: [
    {
      id: "14-three-layers", sec: "입문 §6.1~6.3 · 15단계 Step08.1", title: "디플로이먼트 → 레플리카세트 → 파드",
      fig: { h: 258, alt: "디플로이먼트가 버전별 레플리카세트를 소유하고 레플리카세트가 레이블로 파드를 고른다", f: k => [
        k.box(250, 14, 260, 54, "Deployment  web", { mono: true, fill: "yellow", bold: true, sub: "replicas: 3 · image: nginx:1.27", ss: 11 }),
        k.arrow(330, 70, 190, 104), k.arrow(430, 70, 570, 104, { dash: true, color: "muted" }),
        k.box(60, 106, 260, 48, "ReplicaSet  web-7d9f", { mono: true, fill: "mint", size: 13, sub: "현재 버전 · 3개" }),
        k.box(440, 106, 260, 48, "ReplicaSet  web-5c6b", { mono: true, fill: "paper", size: 13, sub: "옛 버전 · 0개 (롤백용 보관)", dash: true }),
        k.arrow(110, 156, 80, 186), k.arrow(190, 156, 190, 186), k.arrow(270, 156, 300, 186),
        k.box(30, 190, 100, 44, "파드", { fill: "yellow", size: 13, sub: "app=web" }),
        k.box(140, 190, 100, 44, "파드", { fill: "yellow", size: 13, sub: "app=web" }),
        k.box(250, 190, 100, 44, "파드", { fill: "yellow", size: 13, sub: "app=web" }),
        k.red(400, 196, "rs는 '개수', deploy는 '버전'", { size: 17 }),
        k.red(400, 226, "파드는 직접 만들지 않는다", { size: 17 }),
      ] },
      pts: [
        "· ==레플리카세트==: \"`app=web` 파드가 3개여야 한다\" → 모자라면 만들고 남으면 지움",
        "· ==디플로이먼트==: 이미지가 바뀌면 ==새 레플리카세트==를 만들고 옛 것을 0으로 줄임 → 옛 rs는 롤백용으로 남김",
        "· 셀렉터는 레이블로 파드를 '고르는' 것 → 레이블을 바꾼 파드는 rs 관리에서 빠지고, rs는 새 파드를 하나 더 만듦 (입문 §6.2.2)",
        "· 실무에선 레플리카세트를 직접 다루지 않고 ==항상 디플로이먼트==로",
      ],
      end: "*결국, 디플로이먼트만 만지면 나머지는 따라온다",
      cmd: [
        "$ kubectl create deployment web --image=nginx:1.27 --replicas=3",
        "$ kubectl get deploy,rs,pods -l app=web",
        "$ kubectl delete pod <파드 하나>       # 바로 새 파드가 생기는 걸 확인",
        "$ kubectl get pods -l app=web -w      # -w 로 실시간 관찰",
      ],
    },
    {
      id: "14-rolling", sec: "입문 §6.3.1 · §8.4.1 · 15단계 Step08.3", title: "롤링 업데이트",
      fig: { h: 270, alt: "replicas 4, maxSurge 1, maxUnavailable 1일 때 새 버전 파드가 늘고 옛 버전이 주는 단계", f: k => {
        const steps = [[4, 0], [3, 1], [2, 2], [1, 3], [0, 4]];
        const o = [];
        steps.forEach(([old, nw], i) => {
          const y = 18 + i * 44;
          o.push(k.text(20, y + 16, `단계 ${i + 1}`, { size: 12, color: "muted" }));
          for (let j = 0; j < old; j++) o.push(k.box(90 + j * 46, y, 40, 32, "v1", { size: 12, fill: "paper" }));
          for (let j = 0; j < nw; j++) o.push(k.box(90 + (old + j) * 46, y, 40, 32, "v2", { size: 12, fill: "yellow", bold: true }));
        });
        o.push(k.box(420, 20, 320, 104, "", { fill: "blue" }));
        o.push(k.text(434, 72, "strategy:\n  type: RollingUpdate\n  rollingUpdate:\n    maxSurge: 1\n    maxUnavailable: 1", { mono: true, size: 12 }));
        o.push(k.red(420, 160, "maxSurge = 최대 몇 개 더", { size: 17 }), k.red(420, 190, "maxUnavailable = 최대 몇 개 덜", { size: 17 }));
        o.push(k.text(420, 226, "다른 전략: Recreate (전부 내리고 전부 올림 → 중단)", { size: 12, color: "muted" }));
        return o;
      } },
      pts: [
        "· 이미지 변경 (`kubectl set image` 또는 매니페스트 수정 후 apply) → ==롤아웃== 시작",
        "· 새 rs를 1씩 늘리고 옛 rs를 1씩 줄이면서, 항상 일정 개수 이상이 요청을 받도록",
        "· 기본값 maxSurge 25% · maxUnavailable 25% → 파드가 적으면 직접 정하는 게 안전",
        "· !!조건!! 새 파드가 ==readiness 통과==해야 다음 단계 → 프로브가 없으면 '떴지만 아직 준비 안 된' 파드로 트래픽이 감",
        "· 15단계: 롤아웃 · 롤백은 앱 설계 (하위 호환 · 종료 처리)도 뒷받침되어야 함",
      ],
      end: "*결국, 조금씩 갈아 끼우며 서비스는 계속 산다",
    },
    {
      id: "14-rollback", sec: "입문 §6.3.2~6.3.5 · 15단계 Step08.4", title: "롤백과 rollout 명령",
      fig: { h: 216, alt: "리비전 1, 2, 3 이력이 있고 rollout undo로 이전 리비전의 레플리카세트를 다시 키운다", f: k => [
        k.box(30, 40, 160, 60, "리비전 1", { size: 14, sub: "nginx:1.25" }),
        k.box(220, 40, 160, 60, "리비전 2", { size: 14, sub: "nginx:1.27" }),
        k.box(410, 40, 160, 60, "리비전 3", { size: 14, sub: "nginx:1.28-bad", fill: "red" }),
        k.arrow(192, 70, 216, 70), k.arrow(382, 70, 406, 70),
        k.path("M490 102 Q 400 160 310 104", { color: "teal", label: "rollout undo", at: [400, 162], lc: "teal" }),
        k.box(600, 40, 140, 60, "리비전 4", { size: 14, sub: "= 2의 내용", fill: "mint" }),
        k.arrow(572, 70, 596, 70, { dash: true, color: "muted" }),
        k.red(30, 200, "되돌리기 = 옛 rs를 다시 키우기 → 빠름", { size: 17 }),
      ] },
      pts: [
        "· `kubectl rollout status deploy/web` → 진행 상황 / `rollout history` → 리비전 목록",
        "· `kubectl rollout undo deploy/web` (직전) · `--to-revision=1` (특정)",
        "· `rollout pause` / `resume` → 여러 변경을 모아 한 번에 / `rollout restart` → 이미지 그대로 파드만 재생성",
        "· 이력 사유를 남기려면 `kubernetes.io/change-cause` 애너테이션",
        "· 보관할 옛 rs 개수 = `revisionHistoryLimit` (기본 10)",
      ],
      end: "*결국, 배포가 틀리면 undo 한 줄",
      now: "입문 · 15단계에 나오는 `kubectl apply --record` 는 폐기 예정(deprecated) 플래그예요. 지금은 `kubectl annotate deploy/web kubernetes.io/change-cause=\"nginx 1.27로\"` 처럼 직접 남겨요.",
      cmd: [
        "$ kubectl set image deploy/web nginx=nginx:1.28",
        "$ kubectl rollout status deploy/web",
        "$ kubectl rollout history deploy/web",
        "$ kubectl rollout undo deploy/web --to-revision=1",
      ],
    },
    {
      id: "14-scale-heal", sec: "15단계 Step08.2 · §8.5~8.8 · 입문 §12.4", title: "스케일 · 자동 복구 · drain",
      fig: { h: 250, alt: "노드1이 고장나면 그 위 파드는 노드2와 노드3에서 다시 만들어지고, drain은 계획된 점검 때 같은 일을 미리 한다", f: k => [
        k.box(20, 30, 220, 130, "", { fill: "red", dash: true }), k.text(34, 52, "노드1 (장애 · drain)", { bold: true, size: 13 }),
        k.box(40, 70, 80, 36, "파드 A", { size: 12, dash: true }), k.box(140, 70, 80, 36, "파드 B", { size: 12, dash: true }),
        k.box(280, 30, 220, 130, "", { fill: "mint" }), k.text(294, 52, "노드2", { bold: true, size: 13 }),
        k.box(300, 70, 80, 36, "파드 C", { size: 12 }), k.box(400, 70, 80, 36, "파드 A'", { size: 12, fill: "yellow", bold: true }),
        k.box(540, 30, 200, 130, "", { fill: "mint" }), k.text(554, 52, "노드3", { bold: true, size: 13 }),
        k.box(560, 70, 80, 36, "파드 D", { size: 12 }), k.box(650, 70, 80, 36, "파드 B'", { size: 12, fill: "yellow", bold: true }),
        k.path("M120 108 Q 260 150 430 108", { color: "teal" }), k.path("M200 108 Q 440 170 690 108", { color: "teal" }),
        k.text(30, 186, "새 IP · 새 이름 → 같은 파드가 '옮겨가는' 게 아니라 새로 생김", { size: 13, color: "red" }),
        k.text(30, 212, "kubectl scale deploy/web --replicas=5  → 개수만 바꾸기", { size: 13, mono: true }),
        k.text(30, 236, "kubectl cordon / drain / uncordon 노드  → 점검 전후", { size: 13, mono: true }),
      ] },
      pts: [
        "· ==스케일==: `replicas` 값만 바꾸면 끝 (`kubectl scale` 또는 매니페스트 수정)",
        "· ==자동 복구==: 노드가 응답 없으면 일정 시간 뒤 그 노드 파드를 다른 노드에 재생성",
        "  · 15단계 §8.5: 재생성된 파드는 ==IP가 바뀜== → 서비스로 접근해야 하는 이유 (15장)",
        "· ==cordon==: 새 파드 배치 금지 / ==drain==: 기존 파드까지 내보냄 (데몬세트 파드는 `--ignore-daemonsets`)",
        "· 15단계: 디플로이먼트 + 퍼시스턴트 볼륨 + 서비스 = ==HA 구성==",
      ],
      end: "*결국, 파드는 소모품. 디플로이먼트가 개수를 지켜 준다",
    },
    {
      id: "14-troubleshoot", sec: "15단계 Column '파드의 트러블 슈팅'", title: "파드 트러블슈팅 표",
      fig: { h: 292, alt: "파드 상태별 흔한 원인과 확인 명령을 정리한 표", f: k => {
        const rows = [
          ["ImagePullBackOff\nErrImagePull", "이미지 이름 · 태그 오타,\n비공개 레지스트리 인증", "describe → Events"],
          ["ContainerCreating\n(멈춤)", "마운트할 시크릿 · 컨피그맵 ·\nPVC가 없음", "get events | grep 파드"],
          ["CrashLoopBackOff", "앱이 시작 직후 죽음\n(설정 · 환경 변수 · 명령어)", "logs --previous"],
          ["Pending", "자원 부족 · 노드 셀렉터 ·\n테인트로 갈 곳 없음", "describe → FailedScheduling"],
          ["Running인데 0/1", "readiness 실패", "describe → Readiness"],
          ["OOMKilled (137)", "메모리 limits 초과", "describe → Last State"],
        ];
        const o = [k.box(20, 8, 190, 28, "STATUS", { r: 0, fill: "yellow", bold: true, size: 13 }), k.box(210, 8, 290, 28, "흔한 원인", { r: 0, fill: "yellow", bold: true, size: 13 }), k.box(500, 8, 240, 28, "확인", { r: 0, fill: "yellow", bold: true, size: 13 })];
        rows.forEach((r, i) => { const y = 36 + i * 42; o.push(k.box(20, y, 190, 42, r[0], { r: 0, mono: true, size: 11, fill: "red" }), k.box(210, y, 290, 42, r[1], { r: 0, size: 12 }), k.box(500, y, 240, 42, r[2], { r: 0, mono: true, size: 11, fill: "mint" })); });
        return o;
      } },
      pts: [
        "· 순서: `get pods` (상태) → `describe pod` (==Events==) → `logs` (`--previous` 는 직전에 죽은 컨테이너)",
        "· 15단계 예: `maho/webapl3.1` 같은 이미지 이름 오타 → pull access denied",
        "· 15단계 예: 시크릿 `cert` 가 없어서 `FailedMount` → ContainerCreating에서 1시간째",
        "· 그래도 모르겠으면 `kubectl exec` 로 들어가거나, 같은 이미지로 `kubectl run -it --rm debug --image=… -- sh`",
      ],
      end: "*결국, 답은 거의 항상 describe의 Events 맨 아래에 있다",
    },
  ],
});
