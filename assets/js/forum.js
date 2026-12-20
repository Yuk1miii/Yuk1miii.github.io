(() => {
  const board = document.querySelector(".forum-board");
  if (!board) return;
  const fallback = board.querySelector("[data-forum-fallback]");
  let attempts = 0;
  const timer = window.setInterval(() => {
    attempts += 1;
    const frame = board.querySelector(".giscus iframe");
    if (frame) {
      board.classList.add("is-ready");
      if (fallback) fallback.hidden = true;
      window.clearInterval(timer);
      return;
    }
    if (attempts >= 24) {
      board.classList.add("is-slow");
      if (fallback) fallback.hidden = false;
    }
  }, 500);
})();
