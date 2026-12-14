# 포트폴리오 작업 지침

- 요청한 화면과 요소만 수정한다. 기존 디자인, 인터랙션, 반응형 동작, URL은 유지한다.
- 현재 코드에서 문구나 선택자로 검색해 필요한 구간만 읽고 수정한다. 전체 파일을 재작성하거나 채팅에 출력하지 않는다.
- 글자 크기, 간격, 색, 기존 모션 조정은 현재 코드부터 확인한다. 새 디자인이나 자산이 필요할 때만 지정된 Figma 프레임(`node-id`)을 조회한다. 이미지·영상·폰트는 저장소에 있는 파일부터 재사용한다.
- 수정한 부분만 데스크톱·모바일에서 확인한다. 모션을 바꾸면 동작 줄이기 설정도 확인한다. 완료 답변에는 수정 내용과 확인 결과만 짧게 남긴다.
- 미리보기만 요청받았으면 배포하지 않는다. 배포가 필요하면 수정사항을 모아 기존 GitHub Pages 방식으로 반영한다.

## 화면별 시작 파일

| 화면 | 먼저 볼 파일 |
| --- | --- |
| Main · Work · About | `index.html`, `assets/main-trail.css`, `assets/main-trail.js`, `assets/work-redesign.css`, `assets/work-redesign.js`, `assets/about-page.css` 중 해당 화면 파일 |
| Chak! · FICA · ROVE | 각각 `assets/chak/detail.html`, `assets/fica/detail.html`, `assets/rove/index.html` |
| 여백의 향 | 공통 스타일·모션은 `assets/yeobaek/showing.css` · `showing.js`. 마크업 원본은 `scripts/yeobaek-source.jsx`, 출력은 `yeobaek/index.html`(단독)과 `assets/yeobaek/detail.html`(포트폴리오). 마크업 변경은 `scripts/build-yeobaek.mjs`도 확인하고, 수정 후 두 화면을 확인한다. |
| 나눔스퀘어 네오 | `index.html`의 Neo 상세와 `assets/neo-*.css` · `assets/neo-*.js` 중 해당 파일 |
| 나의 이삿짐 · OSOI | `index.html`에서 해당 프로젝트 제목이나 선택자로 검색 |

날짜별 기록은 [WORK_LOG.md](WORK_LOG.md)에 남긴다. 과거 수정 내용을 확인할 때만 연다.
