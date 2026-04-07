# Google Sheets 연동 설정 가이드

## 1단계: Google 스프레드시트 생성

1. [Google Sheets](https://sheets.google.com)에서 새 스프레드시트를 만드세요.
2. 시트 이름을 **"홈스테이 신청"** 등으로 변경하세요.
3. 첫 번째 행(헤더)에 아래 항목을 순서대로 입력하세요:

| A | B | C | D | E | F | G | H | I | J | K |
|---|---|---|---|---|---|---|---|---|---|---|
| 제출일시 | 이름_세례명 | 연락처 | 수용가능인원 | 수용가능성별 | 반려동물 | 언어소통방법 | 기타사항 | 수집이용동의 | 제3자제공동의 | 거부안내확인 |

## 2단계: Google Apps Script 설정

1. 스프레드시트 메뉴에서 **확장 프로그램 > Apps Script** 를 클릭하세요.
2. 기존 코드를 모두 지우고, 아래 코드를 붙여넣으세요:

```javascript
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    sheet.appendRow([
      data.timestamp,
      data.nameBaptismal,
      data.phone,
      data.capacity,
      data.genderPref,
      data.pets,
      data.language,
      data.comments,
      data.privacyCollect,
      data.privacyThirdParty,
      data.privacyNotice
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ result: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: 'error', message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. **저장** 버튼을 클릭하세요 (Ctrl+S).

## 3단계: 웹 앱으로 배포

1. 상단 메뉴에서 **배포 > 새 배포** 를 클릭하세요.
2. 유형 선택에서 **웹 앱** 을 선택하세요.
3. 설정:
   - **설명**: 2027 WYD 동판교성당 홈스테이 신청
   - **실행 계정**: 나
   - **액세스 권한**: **모든 사용자** (Anyone)
4. **배포** 를 클릭하세요.
5. 권한 승인 화면이 나오면 **허용** 을 클릭하세요.
6. 배포된 **웹 앱 URL** 을 복사하세요.

## 4단계: 폼에 URL 연결

`script.js` 파일을 열고 맨 위의 URL을 교체하세요:

```javascript
// 변경 전
const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';

// 변경 후 (예시)
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycb.../exec';
```

## 완료!

이제 폼을 제출하면 Google 스프레드시트에 자동으로 데이터가 저장됩니다.

## 문제 해결

- **CORS 오류**: `mode: 'no-cors'`가 이미 설정되어 있으므로 정상 작동합니다.
- **데이터가 안 들어오는 경우**: Apps Script 배포 시 "모든 사용자"로 설정했는지 확인하세요.
- **스크립트 수정 후**: 반드시 **새 배포**를 해야 변경사항이 반영됩니다.
