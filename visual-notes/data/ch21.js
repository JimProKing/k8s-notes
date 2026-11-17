BOOK.add({
  no: 21, part: "쿠버네티스",
  title: "네임스페이스 · 인증 · 권한",
  short: "네임스페이스 · RBAC",
  one: "누가(주체) 어디서(네임스페이스) 무엇을(리소스) 어떻게(동사) — 롤과 바인딩으로 묶는다",
  terms: {
    title: "이 장의 용어",
    items: [
      ["네임스페이스 (ns)", "클러스터를 논리적으로 나눈 칸. 이름 · 쿼터 · 권한 · 네트워크 정책의 경계"],
      ["인증 (Authentication)", "\"너 누구야?\" → 인증서 · 토큰"],
      ["인가 (Authorization)", "\"그거 해도 돼?\" → ==RBAC=="],
      ["어드미션 컨트롤", "인증 · 인가 뒤 요청을 검사 · 수정 (쿼터 · 기본값 · 정책)"],
      ["서비스 어카운트 (sa)", "파드 · 프로그램용 계정. 네임스페이스마다 `default` 가 있음"],
      ["롤 / 클러스터롤", "허용 목록 (리소스 + 동사). 네임스페이스 안 / 클러스터 전체"],
      ["롤바인딩 / 클러스터롤바인딩", "롤을 주체 (사용자 · 그룹 · sa)에게 연결"],
      ["네트워크 정책", "파드 간 통신 허용 규칙. CNI가 지원해야 동작 (칼리코 등)"],
    ],
  },
  cards: [
    {
      id: "21-namespace", sec: "입문 §4.3.1 · 15단계 Step15.1~15.2", title: "네임스페이스로 나누기",
      fig: { h: 236, alt: "하나의 클러스터 안에 default, kube-system, dev, prod 네임스페이스가 있고 노드와 PV 같은 것은 네임스페이스 밖이다", f: k => [
        k.box(20, 20, 720, 200, "", { fill: "paper" }), k.text(34, 40, "클러스터", { bold: true, size: 13 }),
        k.box(40, 54, 150, 100, "default", { mono: true, fill: "yellow", size: 13, sub: "지정 안 하면 여기" }),
        k.box(205, 54, 150, 100, "kube-system", { mono: true, fill: "mint", size: 13, sub: "시스템 파드" }),
        k.box(370, 54, 150, 100, "dev", { mono: true, fill: "orange", size: 13, sub: "web · db (쿼터 작게)" }),
        k.box(535, 54, 185, 100, "prod", { mono: true, fill: "orange", size: 13, sub: "web · db (같은 이름 OK)" }),
        k.box(40, 168, 680, 38, "네임스페이스 밖: 노드 · PV · 스토리지 클래스 · 클러스터롤 · 네임스페이스 자신", { size: 12, dash: true }),
      ] },
      pts: [
        "· 같은 이름도 ==네임스페이스가 다르면 공존== (`dev/web`, `prod/web`)",
        "· 경계 역할: 이름 · ResourceQuota (20장) · RBAC · 네트워크 정책이 네임스페이스 단위",
        "· 기본 3총사: `default` · `kube-system` · `kube-public` (+ `kube-node-lease`)",
        "· 다른 네임스페이스 서비스 접속: `web.prod` 또는 `web.prod.svc.cluster.local` (22장)",
        "· !!주의!! 네임스페이스는 ==보안 격벽이 아님== → 네트워크는 기본적으로 다 통함 (정책으로 막아야)",
      ],
      end: "*결국, 네임스페이스는 폴더. 잠금은 RBAC과 네트워크 정책이 건다",
      cmd: [
        "$ kubectl create namespace dev",
        "$ kubectl get pods -n kube-system",
        "$ kubectl config set-context --current --namespace=dev",
        "$ kubectl api-resources --namespaced=false    # 네임스페이스 밖 리소스 목록",
      ],
    },
    {
      id: "21-authn", sec: "입문 §13.1 · 15단계 Step15.8", title: "인증 → 인가 → 어드미션",
      fig: { h: 222, alt: "요청은 인증, 인가, 어드미션 컨트롤을 차례로 통과해야 etcd에 기록된다", f: k => [
        k.box(20, 40, 130, 60, "kubectl", { mono: true, fill: "orange", sub: "인증서" }),
        k.box(20, 120, 130, 60, "파드", { fill: "orange", sub: "sa 토큰" }),
        k.arrow(152, 70, 196, 100), k.arrow(152, 150, 196, 120),
        k.box(200, 80, 140, 60, "① 인증", { fill: "yellow", bold: true, sub: "누구?" }),
        k.arrow(342, 110, 376, 110),
        k.box(380, 80, 140, 60, "② 인가 (RBAC)", { fill: "yellow", bold: true, sub: "해도 돼?" }),
        k.arrow(522, 110, 556, 110),
        k.box(560, 80, 110, 60, "③ 어드미션", { fill: "yellow", bold: true, size: 13, sub: "규칙에 맞아?" }),
        k.arrow(672, 110, 700, 110), k.box(704, 90, 40, 40, "etcd", { size: 10, fill: "mint" }),
        k.red(200, 186, "401 Unauthorized", { size: 16 }), k.red(380, 186, "403 Forbidden", { size: 16 }),
      ] },
      pts: [
        "· 사람: kubeconfig의 ==클라이언트 인증서== (입문 §13.1.1: `client-certificate-data` 구조)",
        "· 프로그램 · 파드: ==서비스 어카운트 토큰== → 파드 안 `/var/run/secrets/kubernetes.io/serviceaccount/token`",
        "· 15단계: 담당자별 sa를 만들고 롤을 매핑한 뒤 ==그 토큰을 kubeconfig에 넣어 전달==",
        "· 쿠버네티스엔 '사용자' 오브젝트가 없음 → 사용자는 인증서 CN · 외부 IdP가 정함",
      ],
      end: "*결국, 문 세 개를 다 통과해야 장부(etcd)에 적힌다",
      now: "입문 §13.1.2처럼 서비스 어카운트를 만들면 토큰 시크릿이 자동으로 생기던 건 1.24부터 사라졌어요. 지금은 `kubectl create token 이름` 으로 ==기한 있는 토큰==을 발급해요.",
    },
    {
      id: "21-rbac", sec: "입문 §13.2", title: "RBAC: 롤 + 바인딩",
      fig: { h: 272, alt: "롤은 리소스와 동사의 허용 목록이고 롤바인딩이 그것을 사용자나 서비스 어카운트에 연결한다", f: k => [
        k.box(20, 30, 180, 80, "주체", { fill: "orange", bold: true, sub: "User · Group · SA" }),
        k.box(290, 30, 180, 80, "RoleBinding", { mono: true, fill: "mint", bold: true, size: 13, sub: "누구에게 · 무엇을" }),
        k.box(560, 30, 180, 80, "Role", { mono: true, fill: "yellow", bold: true, sub: "pods: get, list, watch" , submono: true, ss: 10 }),
        k.arrow(286, 70, 204, 70), k.arrow(474, 70, 556, 70),
        k.box(20, 140, 720, 120, "", { fill: "blue" }),
        k.text(34, 200, "kind: Role                          kind: RoleBinding\nmetadata: {namespace: dev,          subjects:\n           name: pod-reader}        - kind: ServiceAccount\nrules:                                name: ci\n- apiGroups: [\"\"]                   roleRef:\n  resources: [\"pods\"]                 kind: Role\n  verbs: [\"get\",\"list\",\"watch\"]       name: pod-reader", { mono: true, size: 11 }),
      ] },
      pts: [
        "· 롤 = ==허용 목록만== (거부 규칙 없음) → 여러 롤이 붙으면 합집합",
        "· 동사: `get` · `list` · `watch` · `create` · `update` · `patch` · `delete` (+ `*`)",
        "· `apiGroups: [\"\"]` = 코어 그룹 (파드 · 서비스) / `apps` = 디플로이먼트",
        "· 기본 클러스터롤: `cluster-admin` · `admin` · `edit` · `view` → 대부분 이걸 바인딩해서 씀",
      ],
      end: "*결국, 롤은 '권한 묶음', 바인딩은 '그 묶음을 누구에게'",
      cmd: [
        "$ kubectl create role pod-reader --verb=get,list,watch --resource=pods -n dev",
        "$ kubectl create rolebinding ci-read --role=pod-reader --serviceaccount=dev:ci -n dev",
        "$ kubectl auth can-i list pods -n dev --as=system:serviceaccount:dev:ci",
        "yes",
        "$ kubectl auth can-i delete pods -n dev --as=system:serviceaccount:dev:ci",
        "no",
      ],
    },
    {
      id: "21-four-combos", sec: "입문 §13.2.1~13.2.5", title: "롤 × 바인딩 4가지 조합",
      fig: { h: 232, alt: "롤과 롤바인딩은 한 네임스페이스, 클러스터롤과 클러스터롤바인딩은 전체, 클러스터롤을 롤바인딩하면 그 네임스페이스에만", f: k => {
        const o = [k.box(170, 14, 280, 34, "RoleBinding (한 ns)", { mono: true, fill: "mint", bold: true, size: 12, r: 0 }), k.box(450, 14, 290, 34, "ClusterRoleBinding (전체)", { mono: true, fill: "mint", bold: true, size: 12, r: 0 })];
        o.push(k.box(20, 48, 150, 80, "Role", { mono: true, fill: "yellow", bold: true, r: 0 }), k.box(20, 128, 150, 80, "ClusterRole", { mono: true, fill: "yellow", bold: true, r: 0 }));
        o.push(k.box(170, 48, 280, 80, "그 네임스페이스에서만", { size: 13, r: 0, sub: "가장 흔함" }));
        o.push(k.box(450, 48, 290, 80, "불가", { size: 14, r: 0, fill: "red", tc: "red" }));
        o.push(k.box(170, 128, 280, 80, "공통 롤을 ns마다 재사용", { size: 13, r: 0, fill: "orange", bold: true, sub: "예) view를 dev에만" }));
        o.push(k.box(450, 128, 290, 80, "클러스터 전체에 권한", { size: 13, r: 0, sub: "노드 · PV 같은 전역 리소스" }));
        return o;
      } },
      pts: [
        "· 롤은 네임스페이스 소속, 클러스터롤은 소속 없음",
        "· ==클러스터롤 + 롤바인딩== → 롤을 ns마다 복사할 필요 없이 \"dev에서만 view\" 같은 조합",
        "· 노드 · PV 같은 ==네임스페이스 밖 리소스==는 클러스터롤 + 클러스터롤바인딩으로만",
        "· 최소 권한 원칙: 파드의 sa에는 정말 필요한 동사만 (기본 `default` sa엔 거의 권한 없음)",
      ],
      end: "*결국, 범위는 바인딩이 정한다",
    },
    {
      id: "21-netpol", sec: "15단계 Step15.7", title: "네트워크 정책",
      fig: { h: 222, alt: "네트워크 정책으로 prod 네임스페이스의 db 파드에는 같은 네임스페이스의 web 파드만 접속하게 한다", f: k => [
        k.box(20, 20, 300, 180, "", { fill: "orange", dash: true }), k.text(34, 40, "ns: dev", { mono: true, bold: true, size: 13 }),
        k.box(60, 80, 200, 50, "아무 파드", { size: 13 }),
        k.box(380, 20, 360, 180, "", { fill: "mint", dash: true }), k.text(394, 40, "ns: prod", { mono: true, bold: true, size: 13 }),
        k.box(400, 70, 120, 44, "web", { mono: true, fill: "yellow" }),
        k.box(600, 70, 120, 44, "db", { mono: true, fill: "yellow", bold: true }),
        k.arrow(522, 92, 596, 92, { color: "teal", label: "3306 허용", ls: 11 }),
        k.path("M262 105 Q 440 170 620 116", { color: "red", label: "차단", at: [440, 168], lc: "red" }),
        k.red(578, 132, "✕", { size: 20 }), k.text(400, 186, "podSelector: app=db · ingress from: app=web", { size: 11, mono: true }),
      ] },
      pts: [
        "· 기본은 ==모든 파드가 모든 파드와 통신 가능==",
        "· `NetworkPolicy` 가 파드를 하나라도 고르면, 그 파드는 ==허용한 것만== 받음 (화이트리스트)",
        "· 조건: `podSelector` · `namespaceSelector` · `ipBlock` + 포트 / 방향: `ingress` · `egress`",
        "· !!필수!! CNI가 지원해야 함 → 15단계는 ==칼리코== 설치 (플라넬 단독은 무시됨)",
      ],
      end: "*결국, 정책을 걸기 전엔 클러스터 안은 다 열려 있다",
    },
  ],
});
