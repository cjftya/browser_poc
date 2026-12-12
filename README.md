# AI Bubble Tip

[모바일에서 체험하기](https://cjftya.github.io/browser_poc/)

페이지에서 콘텐츠를 손가락으로 둘러 그리고, 그 자리에 뜨는 AI 팁을 읽은 다음 두 손가락으로 오므려 모으는 UX 프로토타입이에요. 화면 왼쪽 위의 예시 선택 메뉴에서 페이지를 바꿀 수 있어요.

| 예시 | 선택할 부분 |
| --- | --- |
| [빛과 수면](https://cjftya.github.io/browser_poc/#sleep) | 생체 리듬, 빛 노출 그래프 |
| [전시 관람](https://cjftya.github.io/browser_poc/#museum) | 당일 재입장 안내, 전시관 지도 |
| [셔츠 사이즈](https://cjftya.github.io/browser_poc/#size) | 릴랙스드 핏, 사이즈표 |
| [Kotlin 코드](https://cjftya.github.io/browser_poc/#kotlin) | `filter`, 즐겨찾기 사진 이름을 추출하는 코드 |
| [의류 쇼핑몰](https://cjftya.github.io/browser_poc/#shop) | 셔츠 상품 상세의 옥스퍼드 원단 설명, 실측표 |

1. 점선을 따라 첫 번째 영역을 둘러 그려요. 버블과 설명이 그 자리에 나타나요. 설명은 × 또는 버블을 눌러 닫을 수 있어요.
2. 아래로 스크롤하거나 하단의 이동 버튼을 눌러 두 번째 영역도 둘러 그려요. 설명을 닫으면 오므리기 안내가 나타나요.
3. 보라색 화살표 아래에 두 손가락을 대고 가운데로 오므린 다음 손을 떼요. 모인 카드를 누르면 자세한 내용을 볼 수 있어요.
4. 우측 상단 **⋮ → 처음부터 다시 체험**을 누르면 현재 예시가 초기화돼요.

PC에서는 마우스로 그리고 **팁 모아보기** 버튼으로 마지막 단계를 체험할 수 있어요.

HTML, CSS, SVG와 JavaScript로 구성했어요. Pointer Events로 드로잉과 멀티터치를 처리하고, AI 응답은 미리 작성한 문구를 사용해요. 별도 빌드 없이 `index.html`을 열 수 있어요. GitHub Pages는 `main` 브랜치의 루트에서 배포해요.
