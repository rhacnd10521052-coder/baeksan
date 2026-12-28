# baeksan

비밀번호로 여는 발주서 웹입니다. 내용은 `data.json`에 암호화(AES-256-GCM)되어 있습니다.

내용을 고칠 때는 `PASSWORD=... node tools/lock.mjs unlock`으로 풀어 `private/app.html`을 고친 뒤, `lock`으로 다시 잠급니다. 비밀번호와 `private/` 폴더는 저장소에 올리지 않습니다.

`intranet/`는 비밀번호로 여는 인트라넷입니다. 내용은 암호화되어 있고, 비밀번호 확인과 시트 읽기·쓰기는 구글 Apps Script가 합니다.
