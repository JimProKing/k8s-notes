BOOK.add({
  no: 19, part: "쿠버네티스",
  title: "스토리지와 스테이트풀세트",
  short: "스토리지 · 스테이트풀세트",
  one: "파드는 사라져도 데이터는 PV에. 요청(PVC)과 실물(PV)을 나눠 생각한다",
  terms: {
    title: "이 장의 용어",
    items: [
      ["볼륨", "파드에 붙는 디렉터리. 컨테이너가 재시작돼도 유지 (종류에 따라 파드보다 오래 삶)"],
      ["`emptyDir`", "파드와 ==수명이 같은== 빈 디렉터리. 파드 안 컨테이너끼리 공유"],
      ["`hostPath`", "노드의 디렉터리를 연결. 노드에 묶임 → 일반 앱엔 비추천"],
      ["PV (퍼시스턴트 볼륨)", "관리자가 (또는 자동으로) 준비한 ==실제 저장 공간== 오브젝트"],
      ["PVC (퍼시스턴트 볼륨 클레임)", "사용자의 ==\"10Gi, RWO 주세요\" 요청서=="],
      ["스토리지 클래스", "PV를 ==자동으로 만드는== 방법 (프로비저너 · 디스크 종류)"],
      ["접근 모드", "RWO (한 노드 읽기쓰기) · ROX (여러 노드 읽기) · RWX (여러 노드 읽기쓰기)"],
      ["reclaimPolicy", "PVC 삭제 후 PV 처리: ==Retain== (보존) · Delete (삭제)"],
      ["스테이트풀세트 (sts)", "파드마다 ==고정 이름 · 순서 · 전용 PVC==를 주는 컨트롤러"],
    ],
  },
  cards: [
    {
      id: "19-volume-types", sec: "입문 §14.1 · 15단계 Step11.1~11.2", title: "볼륨 3종: emptyDir · hostPath · 외부",
      fig: { h: 250, alt: "emptyDir은 파드 안에, hostPath는 노드에, nfs나 클라우드 디스크는 클러스터 밖에 데이터가 있다", f: k => [
        k.box(20, 20, 470, 210, "", { fill: "mint" }), k.text(34, 40, "노드", { bold: true, size: 13 }),
        k.box(40, 56, 250, 110, "", { fill: "yellow" }), k.text(52, 74, "파드", { bold: true, size: 13 }),
        k.box(56, 88, 100, 30, "컨테이너", { size: 12 }), k.box(172, 88, 100, 30, "컨테이너", { size: 12 }),
        k.box(56, 126, 216, 30, "emptyDir (파드와 함께 삭제)", { size: 11, fill: "orange" }),
        k.box(320, 90, 150, 50, "/var/data", { mono: true, size: 12, sub: "hostPath", fill: "paper" }),
        k.line(272, 141, 318, 120, { dash: true }),
        k.text(40, 196, "노드가 죽으면 hostPath 데이터도 같이 →", { size: 12, color: "red" }),
        k.box(560, 60, 180, 120, "", { fill: "orange" }), k.text(574, 82, "클러스터 밖", { bold: true, size: 13 }),
        k.text(574, 120, "NFS 서버\n클라우드 디스크\nSDS (Ceph 등)", { size: 12 }),
        k.arrow(292, 72, 556, 100, { both: true, dash: true, color: "teal" }),
        k.red(520, 214, "보존 · 가용성은 외부가 최고", { size: 16 }),
      ] },
      pts: [
        "· ==emptyDir==: 사이드카와 파일 공유 · 캐시 (13장). 파드 지우면 끝",
        "· ==hostPath==: 노드 로그 읽기 등 시스템용. 파드가 다른 노드로 가면 데이터가 없음",
        "· ==외부 스토리지== (NFS · 클라우드 블록 디스크 · SDS) → 노드가 죽어도 데이터 생존",
        "· 15단계: 노드 스토리지 vs 클러스터 외부 스토리지 → ==보존성 · 가용성 위해 외부==",
      ],
      end: "*결국, 데이터의 수명을 무엇에 묶느냐가 볼륨 선택이다",
    },
    {
      id: "19-pv-pvc", sec: "입문 §14.2~14.6 · 15단계 Step11.3~11.6", title: "PV · PVC · 스토리지 클래스",
      fig: { h: 268, alt: "파드는 PVC를 참조하고, PVC는 조건에 맞는 PV에 바인딩되며, 스토리지 클래스가 있으면 PV를 자동으로 만든다", f: k => [
        k.box(20, 100, 140, 60, "파드", { fill: "yellow", bold: true, sub: "volumes: pvc 이름" }),
        k.arrow(162, 130, 216, 130),
        k.box(220, 92, 170, 76, "PVC", { fill: "mint", bold: true, sub: "10Gi · RWO\nclass: fast" }),
        k.arrow(392, 130, 456, 130, { both: true, label: "바인딩 1:1", ls: 12 }),
        k.box(460, 92, 140, 76, "PV", { fill: "orange", bold: true, sub: "10Gi · RWO" }),
        k.arrow(602, 130, 636, 130), k.box(640, 100, 100, 60, "실제 디스크", { size: 12 }),
        k.box(400, 210, 220, 46, "StorageClass  fast", { mono: true, fill: "blue", size: 12, sub: "provisioner: …" }),
        k.path("M320 170 Q 330 230 396 232", { dash: true, color: "teal" }), k.path("M560 208 L 540 172", { color: "teal" }),
        k.text(400, 196, "동적 프로비저닝", { size: 12, color: "teal", bold: true }),
        k.red(20, 30, "개발자: PVC만 쓴다", { size: 18 }), k.red(460, 30, "관리자 · 클라우드: PV 담당", { size: 18 }),
      ] },
      pts: [
        "· ==분리의 이유==: 앱 개발자는 \"얼마나 · 어떤 모드\"만, 어디의 어떤 디스크인지는 인프라 몫",
        "· ==정적==: 관리자가 PV를 미리 만들어 두고 PVC가 조건 (용량 · 모드 · 레이블 셀렉터)에 맞는 걸 가져감",
        "· ==동적==: PVC가 `storageClassName` 을 지정 → 프로비저너가 PV를 ==자동 생성== (15단계: 클라우드 · SDS)",
        "· PVC 크기 늘리기: 스토리지 클래스가 `allowVolumeExpansion: true` 면 PVC의 `storage` 값만 수정 (입문 §14.7)",
        "· 클라우드 디스크는 ==같은 가용 영역== 노드에만 붙는 등 제약 → 미리 확인 (15단계)",
      ],
      end: "*결국, PVC는 주문서, PV는 물건, 스토리지 클래스는 자동 공장",
    },
    {
      id: "19-pv-lifecycle", sec: "입문 §14.2.1~14.2.4", title: "PV 생명 주기",
      fig: { h: 196, alt: "프로비저닝, 바인딩, 사용, 반환 순서로 진행되고 반환 정책은 Retain 또는 Delete다", f: k => [
        k.flow(30, [{ t: "프로비저닝", sub: "정적 · 동적", fill: "paper" }, { t: "바인딩", sub: "PVC ↔ PV", fill: "mint" }, { t: "사용", sub: "파드가 마운트", fill: "yellow", bold: true }, { t: "반환", sub: "PVC 삭제 후", fill: "orange" }], { x0: 20, x1: 740, gap: 36, h: 64 }),
        k.box(560, 120, 180, 30, "Retain → Released (수동 정리)", { size: 11 }),
        k.box(560, 156, 180, 30, "Delete → 디스크까지 삭제", { size: 11, fill: "red" }),
        k.arrow(650, 96, 650, 118),
        k.red(20, 150, "Available → Bound → Released", { size: 17 }),
        k.text(20, 178, "STATUS 칸에서 보이는 상태", { size: 12, color: "muted" }),
      ] },
      pts: [
        "· PV STATUS: ==Available== (빈) → ==Bound== (PVC와 연결) → ==Released== (PVC 지워짐) → Failed",
        "· ==Retain==: PVC를 지워도 데이터 보존 → 관리자가 직접 정리 후 재사용",
        "· ==Delete==: 동적 프로비저닝 기본값 → PVC 지우면 ==클라우드 디스크까지 삭제== (운영 DB면 주의!)",
        "· 사용 중인 PVC는 삭제 보호 (`kubernetes.io/pvc-protection` 파이널라이저)",
      ],
      end: "*결국, 운영 데이터면 reclaimPolicy부터 확인",
      now: "입문에 나오는 `Recycle` 반환 정책(rm -rf 후 재사용)은 폐기됐어요. 지금은 Retain · Delete 두 가지예요.",
    },
    {
      id: "19-statefulset", sec: "입문 §6.5 · 15단계 Step12.1~12.2", title: "스테이트풀세트",
      fig: { h: 266, alt: "스테이트풀세트 파드는 db-0, db-1, db-2 순서로 뜨고 각자 전용 PVC를 가지며 헤드리스 서비스로 고정 DNS 이름을 얻는다", f: k => [
        k.box(220, 14, 320, 44, "StatefulSet db  (serviceName: db)", { mono: true, fill: "yellow", bold: true, size: 12 }),
        ...[0, 1, 2].map(i => {
          const x = 40 + i * 240;
          return k.box(x, 90, 200, 50, `db-${i}`, { mono: true, fill: "mint", bold: true, sub: `db-${i}.db (DNS)`, submono: true, ss: 11 }) +
            k.line(x + 100, 142, x + 100, 168, { dash: true }) +
            k.box(x, 170, 200, 40, `data-db-${i}`, { mono: true, size: 12, fill: "orange", sub: "" }) +
            k.arrow(x + 100, 60, x + 100, 86, { color: "muted" });
        }),
        k.arrow(242, 115, 276, 115, { color: "red" }), k.arrow(482, 115, 516, 115, { color: "red" }),
        k.text(40, 236, "기동: 0 → 1 → 2 (앞이 Ready여야)   종료: 2 → 1 → 0", { size: 13, color: "red" }),
        k.text(40, 258, "volumeClaimTemplates 로 파드마다 PVC 자동 생성 · sts를 지워도 PVC는 남음", { size: 12, color: "muted" }),
      ] },
      pts: [
        "· 디플로이먼트 파드: 이름 무작위 · 서로 교체 가능 (가축) / 스테이트풀세트 파드: ==고정 이름 · 순서 · 전용 저장소== (반려동물)",
        "· ==volumeClaimTemplates== → `data-db-0` 처럼 파드마다 PVC. 파드가 재생성돼도 ==같은 PVC에 다시 붙음==",
        "· ==헤드리스 서비스==와 짝 (15장) → `db-0.db` 로 특정 파드 지목 (마스터 · 레플리카 구분)",
        "· `podManagementPolicy: Parallel` 이면 순서 없이 동시에 (입문 §6.5.2) / `partition` 으로 일부만 업데이트",
        "· 15단계: sts를 지워도 PV는 ==안 지워짐== → 데이터 보호 우선",
      ],
      end: "*결국, '누가 누구인지'가 중요한 파드는 스테이트풀세트",
    },
    {
      id: "19-node-failure", sec: "15단계 Step12.3~12.6", title: "노드 장애와 스테이트풀세트",
      fig: { h: 222, alt: "노드가 응답을 멈추면 디플로이먼트는 다른 노드에 새 파드를 만들지만 스테이트풀세트는 같은 이름의 파드를 함부로 옮기지 않아 사람이 개입해야 한다", f: k => [
        k.box(20, 20, 220, 100, "", { fill: "red", dash: true }), k.text(34, 40, "노드1 응답 없음", { bold: true, size: 13 }),
        k.box(40, 56, 180, 44, "db-0  (Unknown)", { mono: true, size: 12, dash: true }),
        k.red(270, 40, "진짜 죽은 건지 네트워크만 끊긴 건지 모름", { size: 16 }),
        k.red(270, 72, "→ db-0이 두 개 뜨면 데이터 깨짐", { size: 16 }),
        k.red(270, 104, "→ 스테이트풀세트는 기다린다", { size: 16 }),
        k.box(20, 150, 720, 56, "", { fill: "mint" }),
        k.text(34, 172, "복구: ① 노드 재기동  ② 노드를 클러스터에서 제거 (kubectl delete node)", { size: 13 }),
        k.text(34, 194, "③ 파드 강제 삭제 → 다른 노드에서 db-0 재생성, 같은 PVC에 다시 붙음", { size: 13 }),
      ] },
      pts: [
        "· 디플로이먼트는 노드 장애 시 다른 노드에 새 파드 (14장) / 스테이트풀세트는 ==함부로 옮기지 않음==",
        "· 이유: 같은 이름 파드가 둘이 되면 같은 디스크에 동시에 써서 ==데이터 손상== (at-most-one 보장)",
        "· 15단계: 노드 정지 → 멤버에서 제외하는 '테이크 오버'를 수동 · 코드로 자동화하는 예",
        "· 컨트롤러는 노드를 지우는 일까지는 하지 않음 → 운영자 판단",
      ],
      end: "*결국, 스테이트풀세트는 빠른 복구보다 데이터 안전을 고른다",
    },
  ],
});
