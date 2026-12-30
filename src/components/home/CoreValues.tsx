import s from "./StorySections.module.css";

const values = [
  {
    number: "01",
    title: "Chân thành, từ lời chào đầu tiên",
    description:
      "Pha một ly cà phê tử tế, lắng nghe đủ lâu và nói điều mình thực sự có thể làm cho khách.",
  },
  {
    number: "02",
    title: "Đơn giản để bạn thấy dễ chịu",
    description:
      "Từ menu, không gian đến cách phục vụ — mọi thứ đều rõ ràng, vừa đủ và không làm bạn phải nghĩ nhiều.",
  },
  {
    number: "03",
    title: "Tử tế với từng chi tiết nhỏ",
    description:
      "Một chiếc bàn sạch, một góc ngồi yên, một ly nước đúng gu: những điều nhỏ làm nên cảm giác được quan tâm.",
  },
  {
    number: "04",
    title: "Luôn học từ mỗi cuộc gặp",
    description:
      "Chúng tôi lắng nghe góp ý, học thêm về cà phê và điều chỉnh từng ngày để phục vụ tốt hơn.",
  },
  {
    number: "05",
    title: "Không ngại làm tốt hơn",
    description:
      "Một công thức, một quy trình hay cả website đều có thể được cải thiện khi có cách làm hữu ích hơn.",
  },
  {
    number: "06",
    title: "Chất lượng là một thói quen",
    description:
      "Không chỉ ở hạt cà phê, mà trong mọi lần chuẩn bị, mọi cuộc trò chuyện và mọi trải nghiệm tại Từ Đến.",
  },
];

export default function CoreValues() {
  const closing = "Nhỏ thôi, nhưng làm đến nơi.";
  return (
    <section className={s.values}>
      <div className={s.inner}>
        <div className={s.intro}>
          <small>Điều chúng tôi giữ</small>
          <h2>Không chỉ là điều chúng tôi tin.</h2>
          <p>
            Đây là cách Từ Đến chọn phục vụ mỗi ngày — để một lần ghé quán cũng
            để lại cảm giác đáng nhớ.
          </p>
          <p className={s.signature}>{closing}</p>
        </div>
        <ol className={s.list}>
          {values.map((value) => (
            <li key={value.number}>
              <span>{value.number}</span>
              <div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={s.signature + " " + s.mobileEnd}>{closing}</p>
      </div>
    </section>
  );
}
