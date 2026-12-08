# 기사앱 디자인 되돌리기

- `driver-index-before-S634.html` = S634(새 첫 화면 · 아래 탭)를 올리기 직전 기사앱 화면 그대로 (S633 · 커밋 356039f)
- 되돌리는 방법 (다른 업데이트는 살리고 S634 디자인만 빼기): w51 에서 `git apply -R sbtest/src-patches/S634-driver-home-design.patch` → 빌드 → 새 S번호로 올림
- 급할 때(그 뒤 업데이트가 없을 때만): 이 파일을 저장소 맨 위 `index.html` 로 덮어써 올림
