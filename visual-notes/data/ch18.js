BOOK.add({
  no: 18, part: "쿠버네티스",
  title: "잡 · 크론잡 · 데몬세트",
  short: "잡 · 크론잡 · 데몬세트",
  one: "끝나는 일은 잡, 정해진 시각엔 크론잡, 노드마다 하나씩은 데몬세트",
  terms: {
    title: "이 장의 용어",
    items: [
      ["잡 (Job)", "파드가 ==정상 종료할 때까지== 재실행하는 컨트롤러. 배치 처리용"],
      ["`completions`", "성공해야 할 파드 수 (기본 1)"],
      ["`parallelism`", "동시에 돌 파드 수 (기본 1)"],
      ["`backoffLimit`", "실패 재시도 상한 (기본 6). 넘으면 잡 실패"],
      ["`activeDeadlineSeconds`", "잡 전체 제한 시간"],
      ["크론잡 (CronJob)", "크론 형식 스케줄로 ==잡을 정기 생성=="],
      ["`concurrencyPolicy`", "이전 잡이 안 끝났을 때: Allow · Forbid · Replace"],
      ["데몬세트 (ds)", "==모든 (또는 골라진) 노드에 파드 하나씩==. 노드가 늘면 자동 배치"],
    ],
  },
  cards: [
    {
      id: "18-choose", sec: "15단계 Step06 그림2 · 1장 §3.9", title: "워크로드별 컨트롤러 고르기",
      fig: { h: 262, alt: "계속 떠 있어야 하면 디플로이먼트, 데이터를 가지면 스테이트풀세트, 끝나는 일이면 잡, 정기면 크론잡, 노드마다면 데몬세트", f: k => [
        k.box(20, 20, 200, 44, "워크로드가…", { fill: "orange", bold: true }),
        ...[["계속 요청을 기다림 (웹 · API)", "디플로이먼트", "yellow"], ["데이터를 갖고 순서 · 이름이 중요", "스테이트풀세트", "yellow"], ["처리하고 끝남 (배치)", "잡", "mint"], ["정해진 시각마다", "크론잡", "mint"], ["노드마다 하나 (로그 · 모니터링)", "데몬세트", "blue"]].map(([q, a, f], i) => {
          const y = 80 + i * 36;
          return k.text(40, y + 16, q, { size: 13 }) + k.arrow(330, y + 12, 430, y + 12, { color: "muted" }) + k.box(436, y, 180, 28, a, { size: 13, fill: f, bold: true });
        }),
        k.text(436, 46, "+ 파드 단독은 실험용만", { size: 12, color: "red" }),
      ] },
      pts: [
        "· 파드 단독: 죽어도 안 살아남, 수평 확장 X → 실험용",
        "· ==서버형== (종료 안 함, 수평 확장, 죽으면 재기동) → 디플로이먼트",
        "· ==배치형== (정상 종료하면 완료, 실패하면 재시도, 병렬로 단축) → 잡",
        "· 15단계: 워크로드 특성에 맞는 컨트롤러를 고르는 것이 쿠버네티스 사용의 핵심",
      ],
      end: "*결국, '끝나느냐 안 끝나느냐'가 첫 갈림길",
    },
    {
      id: "18-job", sec: "입문 §6.6 · 15단계 Step10.1~10.4", title: "잡: completions · parallelism",
      fig: { h: 252, alt: "completions 6, parallelism 2이면 파드 두 개씩 세 번 돌아 여섯 번 성공하면 완료, 실패하면 backoffLimit까지 재시도", f: k => {
        const o = [k.text(20, 22, "completions: 6   parallelism: 2", { mono: true, size: 14, bold: true })];
        [[0, 1, 0], [1, 1, 1], [2, 1, 2]].forEach(([r]) => {
          const y = 44 + r * 50;
          o.push(k.text(20, y + 22, `회차 ${r + 1}`, { size: 12, color: "muted" }));
          o.push(k.box(90, y, 110, 36, "파드 ✓", { size: 13, fill: "mint" }), k.box(214, y, 110, 36, r === 1 ? "파드 ✗ → 재시도" : "파드 ✓", { size: r === 1 ? 11 : 13, fill: r === 1 ? "red" : "mint" }));
        });
        o.push(k.box(90, 196, 234, 36, "6번 성공 → Complete", { fill: "yellow", bold: true, size: 13 }));
        o.push(k.box(380, 30, 360, 200, "", { fill: "blue" }));
        o.push(k.text(394, 130, "apiVersion: batch/v1\nkind: Job\nspec:\n  completions: 6\n  parallelism: 2\n  backoffLimit: 4\n  template:\n    spec:\n      restartPolicy: Never\n      containers: […]", { mono: true, size: 12 }));
        return o;
      } },
      pts: [
        "· 파드 템플릿의 `restartPolicy` 는 ==Never 또는 OnFailure== 만 (Always 불가)",
        "  · OnFailure: 같은 파드에서 컨테이너 재시작 / Never: ==새 파드==를 만들어 재시도 (로그 남음)",
        "· 잡 종류: ① 단일 (1/1) ② 완료 개수 지정 (completions) ③ 작업 큐 (completions 생략 + parallelism)",
        "· 15단계: 파드 안 컨테이너 ==하나라도== 비정상 종료하면 그 파드는 실패로 보고 재실행",
        "· 끝난 잡 · 파드는 남아 있음 → `ttlSecondsAfterFinished` 로 자동 정리",
      ],
      end: "*결국, 잡은 '성공 횟수'를 채울 때까지 파드를 돌린다",
      cmd: [
        "$ kubectl create job pi --image=perl:5.34 -- perl -Mbignum=bpi -wle 'print bpi(500)'",
        "$ kubectl get jobs -w",
        "NAME   STATUS     COMPLETIONS   DURATION",
        "pi     Complete   1/1           12s",
        "$ kubectl logs job/pi",
      ],
    },
    {
      id: "18-queue", sec: "15단계 Step10.5~10.8 · 입문 §6.6.6", title: "잡 + 메시지 큐 패턴",
      fig: { h: 222, alt: "작업 목록을 메시지 브로커에 넣고 잡의 파드들이 하나씩 꺼내 처리하며 큐가 비면 종료한다", f: k => [
        k.box(20, 80, 150, 60, "작업 투입", { fill: "orange", size: 13, sub: "K8s API 라이브러리" }),
        k.arrow(172, 110, 236, 110),
        k.box(240, 60, 200, 100, "", { fill: "yellow" }), k.text(254, 80, "메시지 브로커 (큐)", { bold: true, size: 13 }),
        k.cells(256, 96, ["1", "2", "3", "4", "5"], { cw: 34, ch: 34, size: 13 }),
        k.arrow(442, 90, 536, 40), k.arrow(442, 110, 536, 110), k.arrow(442, 130, 536, 180),
        k.box(540, 18, 200, 44, "파드: 소수 계산", { fill: "mint", size: 13 }),
        k.box(540, 88, 200, 44, "파드: 소수 계산", { fill: "mint", size: 13 }),
        k.box(540, 158, 200, 44, "파드: 소수 계산", { fill: "mint", size: 13 }),
        k.red(20, 200, "큐가 비면 파드가 정상 종료 → 잡 완료", { size: 17 }),
      ] },
      pts: [
        "· 잡은 파드마다 다른 인자를 주기 어려움 → ==메시지 브로커==에 작업을 넣고 파드가 꺼내 가게",
        "· 15단계 예: 소수 계산 범위를 큐에 넣고, 병렬 파드들이 처리",
        "· ==K8s 클라이언트 API 라이브러리== (파이썬 등)로 매니페스트를 코드에서 생성해 잡 투입 자동화",
        "· 입문 잡 패턴: 작업마다 잡 하나 / 큐 공유 / 고정 개수 + 인덱스",
      ],
      end: "*결국, 잡은 일꾼 수를, 큐는 일감을 관리한다",
    },
    {
      id: "18-cronjob", sec: "입문 §6.7 · 15단계 Step10.9", title: "크론잡 스케줄",
      fig: { h: 232, alt: "크론 표현식 다섯 칸은 분, 시, 일, 월, 요일이고 크론잡이 시각마다 잡을 만든다", f: k => [
        k.cells(30, 26, ["*/5", "*", "*", "*", "*"], { cw: 80, ch: 46, mono: true, size: 18, hi: [0], hic: "yellow" }),
        k.ctext(70, 92, "분", { size: 13 }), k.ctext(150, 92, "시", { size: 13 }), k.ctext(230, 92, "일", { size: 13 }), k.ctext(310, 92, "월", { size: 13 }), k.ctext(390, 92, "요일", { size: 13 }),
        k.red(30, 126, "5분마다", { size: 18 }),
        k.text(30, 160, "0 3 * * *     매일 새벽 3시", { mono: true, size: 13 }),
        k.text(30, 184, "0 9 * * 1-5   평일 오전 9시", { mono: true, size: 13 }),
        k.text(30, 208, "0 0 1 * *     매달 1일 자정", { mono: true, size: 13 }),
        k.box(470, 20, 270, 50, "CronJob", { mono: true, fill: "orange", bold: true }),
        k.arrow(605, 72, 605, 96, { label: "시각마다", lx: 40, ly: 0 }),
        k.box(470, 100, 270, 44, "Job (매번 새로)", { fill: "mint" }),
        k.arrow(605, 146, 605, 166), k.box(470, 170, 270, 44, "Pod", { fill: "yellow" }),
      ] },
      pts: [
        "· 크론잡 → 시각마다 ==잡을 생성== → 잡이 파드를 실행 (세 겹)",
        "· `concurrencyPolicy`: Allow (겹쳐도 실행) · ==Forbid== (이전 거 돌면 건너뜀) · Replace (이전 거 죽이고 새로)",
        "· `startingDeadlineSeconds`: 놓친 실행을 언제까지 따라잡을지 / `successfulJobsHistoryLimit` (3) · `failedJobsHistoryLimit` (1)",
        "· `suspend: true` 로 일시 중지 · 시간대는 `timeZone` 필드 (1.27+)",
      ],
      end: "*결국, 크론잡은 잡을 찍어내는 타이머",
      now: "입문 · 15단계 예제의 `apiVersion: batch/v1beta1` 은 1.25에서 제거됐어요. 지금은 `batch/v1` 이에요.",
    },
    {
      id: "18-daemonset", sec: "입문 §6.4 · 15단계 Step12 마무리", title: "데몬세트",
      fig: { h: 216, alt: "데몬세트는 노드마다 파드를 정확히 하나씩 두고 노드가 추가되면 거기에도 자동으로 하나 만든다", f: k => [
        ...[0, 1, 2].map(i => k.box(20 + i * 190, 30, 170, 120, "", { fill: "mint" }) + k.text(34 + i * 190, 50, `노드 ${i + 1}`, { bold: true, size: 13 }) + k.box(36 + i * 190, 66, 138, 34, "fluentd", { mono: true, fill: "yellow", size: 12 }) + k.box(36 + i * 190, 106, 138, 30, "앱 파드들…", { size: 11 })),
        k.box(590, 30, 150, 120, "", { fill: "paper", dash: true }), k.text(604, 50, "새 노드 4", { bold: true, size: 13 }),
        k.box(606, 66, 118, 34, "fluentd", { mono: true, fill: "yellow", size: 12, dash: true }),
        k.red(600, 130, "자동 추가", { size: 16 }),
        k.text(20, 184, "쓰임: 로그 수집 (플루언트디) · 노드 모니터링 (node-exporter) · 네트워크 (CNI · kube-proxy)", { size: 13 }),
      ] },
      pts: [
        "· 스케줄러에 개수를 맡기지 않고 ==노드당 하나==를 보장",
        "· 일부 노드만: `nodeSelector` · 어피니티로 제한 (20장)",
        "· 업데이트 전략: `RollingUpdate` (기본, `maxUnavailable`) · `OnDelete` (파드를 지울 때만 갱신)",
        "· kube-proxy · CNI 에이전트도 데몬세트로 돌아감 (`kubectl get ds -n kube-system`)",
      ],
      end: "*결국, '모든 노드에 하나씩'이면 데몬세트",
    },
  ],
});
