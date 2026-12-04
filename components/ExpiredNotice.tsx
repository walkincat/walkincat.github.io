/** Shown at the top of every post whose frontmatter has `expired: true`. */
export const EXPIRED_TEXT = "這是歷史存檔內容：文中的活動、優惠與年化報酬已過期，僅供回顧，不構成投資建議。";

export function ExpiredNotice() {
  return (
    <p className="wc-expired" role="note" data-expired-notice>
      <strong className="wc-expired__label">已過期</strong>
      {EXPIRED_TEXT}
    </p>
  );
}
