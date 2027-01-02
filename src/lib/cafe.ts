export const hours = { opens: "07:00", closes: "22:00" };
export const schedule = hours.opens + " – " + hours.closes;
export const entrances =
  "219 Tô Hiệu hoặc số 2 ngõ 215 Tô Hiệu, Nghĩa Đô, Hà Nội";
export const directions = [
  { label: "219 Tô Hiệu", url: "https://maps.app.goo.gl/QMD2MBb9AGcSVPUx9" },
  {
    label: "Số 2 ngõ 215 Tô Hiệu",
    url:
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("2 ngõ 215 phố Tô Hiệu, Nghĩa Đô, Hà Nội, Việt Nam"),
  },
];
export const phones = ["0988 242 921", "0972 516 250", "0981 815 219"];
export const phoneNumbers = phones.map(
  (number) => "+84" + number.slice(1).replaceAll(" ", ""),
);
export const cafeDescription =
  "Từ Đến Coffee có hai lối vào tại " +
  entrances +
  ". Xem thực đơn và chỉ đường. Mở cửa hằng ngày " +
  schedule +
  ".";
