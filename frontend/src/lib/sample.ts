import { vnFuture } from "@/lib/datetime";
import type { CardContent, Category, Person } from "@/types";

const UNSPLASH = "https://images.unsplash.com/";

export const EMPTY_PERSON: Person = { name: "", role: "", father: "", mother: "", address: "" };

export const EMPTY_CONTENT: CardContent = {
  host_names: "",
  subtitle: "",
  message: "",
  event_datetime: null,
  lunar_date: "",
  ceremony_datetime: null,
  ceremony_place: "",
  venue: "",
  address: "",
  maps_url: null,
  cover_image: "",
  images: [],
  host_a: EMPTY_PERSON,
  host_b: EMPTY_PERSON,
  schedule: [],
  dress_code: "",
  gifts: [],
  closing: "",
};

/** Merge stored (possibly older / partial) content with defaults so the renderer never sees undefined. */
export function normalizeContent(c: Partial<CardContent> | undefined): CardContent {
  return {
    ...EMPTY_CONTENT,
    ...c,
    host_a: { ...EMPTY_PERSON, ...c?.host_a },
    host_b: { ...EMPTY_PERSON, ...c?.host_b },
    images: c?.images ?? [],
    schedule: c?.schedule ?? [],
    gifts: c?.gifts ?? [],
  };
}

const future = vnFuture;

export const SAMPLE_CONTENT: CardContent = {
  ...EMPTY_CONTENT,
  host_names: "Minh Anh & Linh",
  subtitle: "Save the date",
  message: "Trân trọng báo tin lễ thành hôn của con chúng tôi.",
  event_datetime: future(45, 18),
  lunar_date: "(Tức ngày 15 tháng Chạp năm Bính Ngọ)",
  ceremony_datetime: future(45, 9),
  ceremony_place: "Tư gia nhà gái",
  venue: "Trung tâm tiệc cưới Hoa Sen",
  address: "12 Tràng Thi, Hoàn Kiếm, Hà Nội",
  maps_url: "https://maps.google.com/?q=Trang+Thi+Hanoi",
  images: [
    `${UNSPLASH}photo-1511285560929-80b456fea0bc?w=800`,
    `${UNSPLASH}photo-1465495976277-4387d4b0b4c6?w=800`,
    `${UNSPLASH}photo-1583939003579-730e3918a45a?w=800`,
    `${UNSPLASH}photo-1522673607200-164d1b6ce486?w=800`,
  ],
  host_a: { name: "Nguyễn Minh Anh", role: "Trưởng nam", father: "Nguyễn Văn Hải", mother: "Trần Thị Thu", address: "Ba Đình, Hà Nội" },
  host_b: { name: "Lê Thùy Linh", role: "Út nữ", father: "Lê Quang Vinh", mother: "Phạm Thị Hoa", address: "Đống Đa, Hà Nội" },
  schedule: [
    { time: "17:30", label: "Đón khách" },
    { time: "18:00", label: "Khai tiệc" },
    { time: "18:30", label: "Nghi thức cưới" },
    { time: "19:00", label: "Cắt bánh & nâng ly" },
  ],
  dress_code: "Tông pastel hoặc trắng kem",
  closing: "Sự hiện diện của quý khách là niềm vinh hạnh của gia đình chúng tôi!",
};

const SAMPLES: Record<Category, CardContent> = {
  wedding: SAMPLE_CONTENT,
  birthday: {
    ...EMPTY_CONTENT,
    host_names: "Bé Bảo An",
    subtitle: "Mừng sinh nhật 5 tuổi",
    message: "Mời bạn đến chung vui, thổi nến và ăn bánh cùng Bảo An nhé!",
    event_datetime: future(20, 17),
    venue: "Nhà hàng Sao Mai",
    address: "45 Cầu Giấy, Hà Nội",
    maps_url: "https://maps.google.com/?q=Cau+Giay+Hanoi",
    images: [`${UNSPLASH}photo-1530103862676-de8c9debad1d?w=800`, `${UNSPLASH}photo-1513151233558-d860c5398176?w=800`, `${UNSPLASH}photo-1527529482837-4698179dc6ce?w=800`],
    schedule: [
      { time: "17:00", label: "Đón khách, chụp ảnh" },
      { time: "17:30", label: "Thổi nến, cắt bánh" },
      { time: "18:00", label: "Ăn tối và trò chơi" },
    ],
    dress_code: "Trang phục màu sắc tươi vui",
    closing: "Cảm ơn bạn đã đến chung vui cùng bé!",
  },
  event: {
    ...EMPTY_CONTENT,
    host_names: "Gala Cuối Năm 2026",
    subtitle: "Trân trọng kính mời",
    message: "Cùng nhìn lại một năm đáng nhớ và chào đón chặng đường mới.",
    event_datetime: future(30, 18),
    venue: "Khách sạn Hà Nội Grand",
    address: "8 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội",
    maps_url: "https://maps.google.com/?q=Ly+Thuong+Kiet+Hanoi",
    images: [`${UNSPLASH}photo-1511578314322-379afb476865?w=800`, `${UNSPLASH}photo-1501281668745-f7f57925c3b4?w=800`, `${UNSPLASH}photo-1527529482837-4698179dc6ce?w=800`],
    schedule: [
      { time: "18:00", label: "Đón khách" },
      { time: "18:30", label: "Khai mạc" },
      { time: "19:00", label: "Tiệc tối & văn nghệ" },
      { time: "20:30", label: "Bốc thăm may mắn" },
    ],
    dress_code: "Lịch sự, tông đen và vàng",
    closing: "Rất hân hạnh được đón tiếp quý khách!",
  },
  anniversary: {
    ...EMPTY_CONTENT,
    host_names: "Hùng & Lan",
    subtitle: "Kỷ niệm 10 năm ngày cưới",
    message: "Mười năm bên nhau, chúng tôi muốn cùng bạn chia sẻ niềm vui này.",
    event_datetime: future(25, 18),
    venue: "Nhà hàng Hồ Tây",
    address: "Tây Hồ, Hà Nội",
    maps_url: "https://maps.google.com/?q=Tay+Ho+Hanoi",
    images: [`${UNSPLASH}photo-1518199266791-5375a83190b7?w=800`, `${UNSPLASH}photo-1522673607200-164d1b6ce486?w=800`, `${UNSPLASH}photo-1465495976277-4387d4b0b4c6?w=800`],
    closing: "Cảm ơn vì đã luôn đồng hành cùng chúng tôi!",
  },
  invitation: {
    ...EMPTY_CONTENT,
    host_names: "Tân gia nhà Minh",
    subtitle: "Thân mời bạn đến chơi",
    message: "Nhà mới, niềm vui mới. Mời bạn ghé thăm và dùng bữa thân mật cùng gia đình.",
    event_datetime: future(15, 11),
    venue: "Căn hộ 1208, tòa A",
    address: "Vinhomes Smart City, Nam Từ Liêm, Hà Nội",
    maps_url: "https://maps.google.com/?q=Smart+City+Hanoi",
    schedule: [
      { time: "11:00", label: "Đón khách, tham quan nhà" },
      { time: "11:30", label: "Dùng bữa trưa" },
    ],
    closing: "Rất mong được đón bạn!",
  },
};

/** Demo content matching the template's category, with the template photo as cover. */
export function sampleFor(tpl: { category: Category; preview_image: string }): CardContent {
  return { ...SAMPLES[tpl.category], cover_image: tpl.preview_image };
}
