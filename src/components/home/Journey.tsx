"use client";

import { motion } from "framer-motion";

import s from "./StorySections.module.css";

const steps = [
  {
    number: "01",
    title: "Dừng lại",
    text: "Một khoảng lặng để hít thở, đặt chiếc điện thoại xuống và trở về với chính mình.",
  },
  {
    number: "02",
    title: "Thưởng thức",
    text: "Một ly cà phê được pha chỉn chu — đủ chậm để cảm nhận, đủ ngon để nhớ.",
  },
  {
    number: "03",
    title: "Kết nối",
    text: "Một cuộc trò chuyện, một ý tưởng, hay đơn giản là ngồi cạnh người mình quý.",
  },
  {
    number: "04",
    title: "Đi tiếp",
    text: "Rời quán với một chút năng lượng mới cho hành trình phía trước.",
  },
];

export default function Journey() {
  return (
    <section id="journey" className={s.journey}>
      <div className={s.inner}>
        <div className={s.intro}>
          <small>Bốn nhịp ở Từ Đến</small>
          <h2>
            Một ly cà phê,
            <br /> một hành trình nhỏ.
          </h2>
          <p>
            Có những ngày ta không cần một điều gì quá lớn — chỉ cần một nơi để
            dừng, nạp lại năng lượng và đi tiếp.
          </p>
        </div>
        <ol className={s.steps}>
          {steps.map((step, index) => (
            <motion.li
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <motion.span whileHover={{ scale: 1.08 }}>
                {step.number}
              </motion.span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <p className={s.signature}>
          From where you are,
          <br />
          To where you want to be.
        </p>
      </div>
    </section>
  );
}
