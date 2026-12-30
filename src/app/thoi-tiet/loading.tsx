import s from "./sky.module.css";
export default function Loading() {
  return (
    <main className={s.page}>
      <div className={s.wrap}>
        <p role="status">Đang lấy dự báo…</p>
        <div className={s.hero} />
      </div>
    </main>
  );
}
