// script.js

document.addEventListener("DOMContentLoaded", () => {
  /* =========================
     0) 사용자 환경 감지
     ========================= */
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* =========================
     1) SECTION FADE-UP (IntersectionObserver)
     ========================= */
  const sections = document.querySelectorAll(".section");

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    sections.forEach((section) => io.observe(section));
  } else {
    // fallback (아주 구형 브라우저)
    sections.forEach((section) =>
      section.classList.add("is-visible")
    );
  }

  /* =========================
     2) CUSTOM CURSOR
     ========================= */
  const cursor = document.querySelector(".cursor");

  if (cursor && !reduceMotion) {
    cursor.style.opacity = "0";

    // 마우스 이동 → 커서 위치 동기화
    window.addEventListener("mousemove", (e) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      cursor.style.opacity = "1";
    });

    // hover 시 커서 확대 (이벤트 위임)
    const hoverSelector =
      "a, button, .work-item, .guide-card, .guide-preview";

    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(hoverSelector)) {
        cursor.classList.add("is-hover");
      }
    });

    document.addEventListener("mouseout", (e) => {
      if (e.target.closest(hoverSelector)) {
        cursor.classList.remove("is-hover");
      }
    });

    // 키보드 탭 사용 시 기본 커서로 복귀
    window.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        document.body.style.cursor = "auto";
        cursor.style.opacity = "0";
      }
    });
  } else if (cursor) {
    // reduce motion 환경
    cursor.style.opacity = "0";
  }

  /* =========================
     3) BRANDING IMAGE AUTO SLIDER
     ========================= */
  const brandingImages = document.querySelectorAll(
    ".branding-slider .branding-image"
  );

  if (brandingImages.length >= 2 && !reduceMotion) {
    let index = 0;
    const intervalTime = 3000;
    let timer = null;

    // active 없는 경우 첫 이미지 활성화
    const activeIndex = Array.from(brandingImages).findIndex((img) =>
      img.classList.contains("active")
    );
    index = activeIndex >= 0 ? activeIndex : 0;
    brandingImages[index].classList.add("active");

    const startSlider = () => {
      if (timer) return;
      timer = setInterval(() => {
        brandingImages[index].classList.remove("active");
        index = (index + 1) % brandingImages.length;
        brandingImages[index].classList.add("active");
      }, intervalTime);
    };

    const stopSlider = () => {
      if (!timer) return;
      clearInterval(timer);
      timer = null;
    };

    startSlider();

    // 탭 비활성화 시 슬라이더 정지
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopSlider();
      else startSlider();
    });
  }

  /* =========================
     4) SAFETY: 모바일 터치 환경 커서 제거
     ========================= */
  if ("ontouchstart" in window) {
    document.body.style.cursor = "auto";
    if (cursor) cursor.style.display = "none";
  }
});

/* =========================
   BACKGROUND VIDEO CHAIN LOOP (for weird filenames)
   ========================= */
(() => {
  const video = document.getElementById("bgVideo");
  if (!video) return;

  // ✅ 파일명 그대로
  const sources = ["./girl.mp4_1", "./girl.mp4_2"];
  let index = 0;

  const playIndex = (i) => {
    index = i;
    video.src = sources[index];

    // iOS/Safari 대비: 재생 시도
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  };

  // 끝나면 다음 파일로
  video.addEventListener("ended", () => {
    const next = (index + 1) % sources.length;
    playIndex(next);
  });

  // 첫 재생
  playIndex(0);
})();
