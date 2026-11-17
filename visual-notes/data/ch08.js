BOOK.add({
  no: 8, part: "도커",
  title: "도커 컴포즈로 웹 서비스 구축",
  short: "도커 컴포즈",
  one: "docker run 세 줄 + volume·network 준비를 compose.yaml 한 파일로",
  terms: {
    title: "이 장의 용어",
    items: [
      ["`compose.yaml`", "도커 컴포즈 정의 파일. 공식 추천 이름 (옛 이름 `docker-compose.yml` 도 읽음)"],
      ["서비스", "컴포즈에서 컨테이너 하나의 정의 단위 (`services:` 아래 `app`, `db`, `mail`)"],
      ["`compose up` / `down`", "정의대로 전부 생성 · 가동 / 전부 정지 · 삭제 (네트워크까지)"],
      ["`compose ps` / `exec`", "목록 / 서비스 이름으로 명령 실행"],
      ["`.env`", "컴포즈 파일의 `${변수}` 값을 넣는 파일"],
      ["`.dockerignore`", "빌드 컨텍스트에서 뺄 파일 목록"],
      ["Mailpit", "테스트용 SMTP 서버. 보낸 메일이 밖으로 안 나가고 웹 UI(8025)에서 보임"],
      ["v1 / v2", "`docker-compose` (v1, 2021 지원 종료) / `docker compose` (v2, 지금)"],
    ],
  },
  cards: [
    {
      id: "8-architecture", sec: "도커 §24~27", title: "만들 서비스: 앱 · DB · 메일",
      fig: { h: 268, alt: "브라우저가 앱 컨테이너 8000과 메일 웹UI 8025에 접속하고, 앱은 work-network로 DB와 메일에 접속한다", f: k => [
        k.box(20, 20, 720, 236, "", { fill: "paper" }), k.text(34, 40, "호스트머신", { bold: true, size: 13 }),
        k.box(140, 56, 580, 120, "", { fill: "mint", dash: true }), k.text(152, 74, "work-network", { size: 12, mono: true }),
        k.box(170, 90, 150, 70, "app", { fill: "yellow", bold: true, sub: "php:8.2.23 + 빌드", ss: 11, mono: true }),
        k.box(370, 90, 150, 70, "db", { fill: "yellow", bold: true, sub: "mysql:8.4.2", ss: 11, mono: true }),
        k.box(560, 90, 150, 70, "mail", { fill: "yellow", bold: true, sub: "mailpit:v1.20.4", ss: 11, mono: true }),
        k.arrow(322, 118, 366, 118), k.path("M245 162 Q 440 200 632 162", { label: "SMTP 1025", at: [540, 200] }),
        k.oval(70, 120, 46, 26, "브라우저", { fill: "orange", size: 12 }),
        k.arrow(116, 112, 166, 112, { label: "8000", ls: 11, ly: -16 }),
        k.box(170, 212, 150, 30, "src/ (바인드)", { fill: "orange", size: 12 }),
        k.box(370, 212, 150, 30, "db 볼륨 + init SQL", { fill: "mint", size: 12 }),
        k.box(560, 212, 150, 30, "mail 볼륨", { fill: "mint", size: 12 }),
        k.line(245, 162, 245, 210, { dash: true }), k.line(445, 162, 445, 210, { dash: true }), k.line(635, 162, 635, 210, { dash: true }),
      ] },
      pts: [
        "· 전체 요건: 정지 시 자동 삭제 · 백그라운드 · ==한국 시간== · 컨테이너끼리 통신",
        "· DB: 호스트에서도 접속 (디버깅), 데이터 유지 (볼륨), ==초기 데이터== (`/docker-entrypoint-initdb.d` 에 SQL 바인드)",
        "· 앱: 브라우저 접속 (`8000:8000`), 소스는 호스트에서 작성 (바인드)",
        "· 메일: 웹 UI 접속 (`8025:8025`), 메일 유지 (볼륨). SMTP 1025는 공개 안 함 (앱만 씀)",
        "· 책의 방법: 요건 → 컨테이너별 옵션 표 → 구성도 → `docker run` 세 줄 → 컴포즈로 이식",
      ],
      end: "*결국, 그림부터 그리고 옵션은 그다음. 구성도가 설계도",
    },
    {
      id: "8-run-to-compose", sec: "도커 §28.2", title: "run 옵션 → compose.yaml 대응",
      fig: { h: 290, alt: "container run의 각 옵션이 compose.yaml의 어떤 프로퍼티로 옮겨지는지 대응표", f: k => {
        const rows = [
          ["--name", "불필요 (서비스 이름)"],
          ["--rm", "불필요 (down이 삭제)"],
          ["--detach", "up -d (파일에 못 씀)"],
          ["--env", "environment:"],
          ["--publish", "ports:"],
          ["--mount (volume/bind)", "volumes:"],
          ["network create", "불필요 (자동 생성)"],
          ["IMAGE / image build", "image: / build:"],
        ];
        const o = [k.box(20, 10, 210, 28, "docker 명령어", { r: 0, fill: "yellow", bold: true, size: 13 }), k.box(230, 10, 190, 28, "compose.yaml", { r: 0, fill: "yellow", bold: true, size: 13 })];
        rows.forEach((r, i) => { const y = 38 + i * 30, gone = /불필요|파일에/.test(r[1]); o.push(k.box(20, y, 210, 30, r[0], { r: 0, mono: true, size: 12 }), k.box(230, y, 190, 30, r[1], { r: 0, size: 12, fill: gone ? "red" : "mint" })); });
        o.push(k.box(450, 10, 290, 270, "", { fill: "blue" }));
        o.push(k.text(462, 145, "services:\n  app:\n    build: ./docker/app\n    ports:\n      - \"8000:8000\"\n    volumes:\n      - type: bind\n        source: ./src\n        target: /my-work\n  db:\n    image: mysql:8.4.2\n    environment:\n      MYSQL_ROOT_PASSWORD: secret", { mono: true, size: 11.5 }));
        return o;
      } },
      pts: [
        "· 컴포즈는 컨테이너를 ==서비스==로 다룸 → `services:` 바로 아래 키가 서비스 이름 (= 접속 호스트명)",
        "· 네트워크는 ==자동 생성== → 모든 서비스가 한 브릿지에 붙어서 이름으로 통신",
        "· 볼륨은 최상위 `volumes:` 에 선언 + 서비스의 `volumes:` 에서 마운트",
        "· `build:` 를 쓰면 up 할 때 이미지 빌드까지",
      ],
      end: "*결국, 명령어에 흩어져 있던 설정이 파일 하나로 모인다",
    },
    {
      id: "8-up-down", sec: "도커 §28.1 · §28.3", title: "compose up · ps · exec · down",
      fig: { h: 236, alt: "compose up은 네트워크, 볼륨, 컨테이너를 만들고 down은 컨테이너와 네트워크를 지운다", f: k => [
        k.box(300, 20, 160, 60, "compose.yaml", { mono: true, fill: "yellow", bold: true }),
        k.arrow(298, 50, 186, 50, { label: "up -d", ls: 13 }),
        k.box(20, 20, 160, 196, "", { fill: "mint" }),
        k.text(34, 44, "생성", { bold: true, size: 13 }),
        k.text(34, 128, "① 네트워크\n\n② 볼륨\n\n③ 이미지 빌드\n\n④ 컨테이너 ×3", { size: 13 }),
        k.arrow(462, 50, 576, 50, { label: "down", ls: 13 }),
        k.box(580, 20, 160, 196, "", { fill: "red" }),
        k.text(594, 44, "삭제", { bold: true, size: 13 }),
        k.text(594, 94, "컨테이너 ×3\n\n네트워크", { size: 13 }),
        k.text(594, 160, "볼륨은 남음", { size: 13, color: "teal", bold: true }),
        k.text(594, 184, "(-v 주면 삭제)", { size: 12, color: "muted" }),
        k.box(220, 120, 320, 40, "$ docker compose ps", { mono: true, fill: "blue", size: 13 }),
        k.box(220, 170, 320, 40, "$ docker compose exec db mysql -u app -p", { mono: true, fill: "blue", size: 12 }),
      ] },
      pts: [
        "· `compose up` 에 `--detach` 를 주는 것만은 파일로 못 옮김 → 명령에 직접",
        "· 프로젝트 이름 = 디렉터리 이름 → 컨테이너가 `work-app-1` 처럼 접두사가 붙음",
        "· `compose exec` 는 ==컨테이너 이름 대신 서비스 이름== (`db`) 으로 지정",
        "· `compose down`: 컨테이너 + 네트워크 삭제, 볼륨은 유지 → 다시 up 해도 데이터 그대로",
      ],
      end: "*결국, up 한 번에 환경 전체, down 한 번에 정리",
    },
    {
      id: "8-project", sec: "도커 §30", title: ".env · .dockerignore · 파일 합치기",
      fig: { h: 228, alt: "env 파일로 compose.yaml의 값을 바꾸고, dockerignore로 빌드에서 파일을 빼고, 여러 compose 파일을 합친다", f: k => [
        k.box(20, 20, 220, 90, "", { fill: "blue" }), k.text(32, 44, ".env", { mono: true, bold: true, size: 13 }),
        k.text(32, 76, "DB_PASSWORD=pass1234\nAPP_PORT=8000", { mono: true, size: 12 }),
        k.arrow(242, 65, 286, 65),
        k.box(290, 20, 450, 90, "", { fill: "blue" }), k.text(302, 44, "compose.yaml", { mono: true, bold: true, size: 13 }),
        k.text(302, 76, "ports: [\"${APP_PORT:-8000}:8000\"]\nMYSQL_PASSWORD: ${DB_PASSWORD:?필수}", { mono: true, size: 12 }),
        k.box(20, 132, 220, 80, "", { fill: "mint" }), k.text(32, 156, ".dockerignore", { mono: true, bold: true, size: 13 }), k.text(32, 190, ".git\nnode_modules", { mono: true, size: 12 }),
        k.box(290, 132, 450, 80, "", { fill: "mint" }),
        k.text(302, 156, "docker compose -f compose.yaml", { mono: true, size: 12 }),
        k.text(302, 178, "               -f compose.override.yaml up", { mono: true, size: 12 }),
        k.text(302, 202, "공통 + 개인 설정 합치기", { size: 12, color: "muted" }),
      ] },
      pts: [
        "· `${VAR}` 값은 `.env` 에서 → 비밀번호 · 포트를 사람마다 다르게, 파일은 깃에서 빼기",
        "· 기본값 `${VAR:-기본}` / 필수 `${VAR:?메시지}` → `.env` 가 없을 때 대비",
        "· `compose config` 로 변수가 채워진 최종 결과 확인 (책 표기는 'compose convert')",
        "· `.dockerignore`: 빌드 컨텍스트에서 제외 → 빌드 빨라지고 비밀 파일이 이미지에 안 들어감",
      ],
      end: "*결국, 값은 .env로, 빼는 건 .dockerignore로, 차이는 파일 합치기로",
    },
  ],
});
