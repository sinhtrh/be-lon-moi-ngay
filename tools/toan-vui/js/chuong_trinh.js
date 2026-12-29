/* Chương trình Toán 2 – Kết nối tri thức với cuộc sống (75 bài, 14 chủ đề)
   Nguồn bảng phân phối chương trình: (vndoc, vietjack; tuần lệch ±1) */
(function () {
  'use strict';
  const TV = window.TV;
  const B = (so, ten, tuan, sk, extra) => Object.assign({ so, ten, tuan, sk }, extra || {});
  TV.CT = [
    { id: 1, ten: 'Ôn tập và bổ sung', icon: '🏝️', mau: '#5DCB61', hk: 1, bai: [
      B(1, 'Ôn tập các số đến 100', 1, ['so100_cautao', 'so100_sosanh'], { game: 'blocks' }),
      B(2, 'Tia số. Số liền trước, số liền sau', 1, ['lien_truoc_sau']),
      B(3, 'Các thành phần của phép cộng, phép trừ', 2, ['thanh_phan']),
      B(4, 'Hơn, kém nhau bao nhiêu', 2, ['hon_kem']),
      B(5, 'Ôn tập phép cộng, phép trừ (không nhớ) trong phạm vi 100', 3, ['cong_tru_kn100', 'lv100n'], { wp: true }),
      B(6, 'Luyện tập chung', 3, ['so100_cautao', 'so100_sosanh', 'lien_truoc_sau', 'thanh_phan', 'hon_kem', 'cong_tru_kn100', 'lv100n']),
    ] },
    { id: 2, ten: 'Phép cộng, phép trừ (qua 10) trong phạm vi 20', icon: '🌋', mau: '#FF8A5B', hk: 1, bai: [
      B(7, 'Phép cộng (qua 10) trong phạm vi 20', 4, ['cong_qua10']),
      B(8, 'Bảng cộng (qua 10)', 5, ['cong_qua10', 'so_sanh_tong']),
      B(9, 'Bài toán về thêm, bớt một số đơn vị', 5, ['lv20a'], { wp: true }),
      B(10, 'Luyện tập chung', 6, ['cong_qua10', 'so_sanh_tong', 'lv20a']),
      B(11, 'Phép trừ (qua 10) trong phạm vi 20', 6, ['tru_qua10']),
      B(12, 'Bảng trừ (qua 10)', 7, ['tru_qua10', 'bang_cong_tru']),
      B(13, 'Bài toán về nhiều hơn, ít hơn một số đơn vị', 7, ['lv20_ss'], { wp: true }),
      B(14, 'Luyện tập chung', 8, ['bang_cong_tru', 'tinh_2dau', 'lv20', 'lv20_ss']),
    ] },
    { id: 3, ten: 'Làm quen với khối lượng, dung tích', icon: '⚖️', mau: '#B37CFF', hk: 1, bai: [
      B(15, 'Ki-lô-gam', 9, ['kg']),
      B(16, 'Lít', 9, ['lit']),
      B(17, 'Thực hành và trải nghiệm với các đơn vị ki-lô-gam, lít', 9, ['kg', 'lit']),
      B(18, 'Luyện tập chung', 10, ['kg', 'lit', 'lv_kgl'], { wp: true }),
    ] },
    { id: 4, ten: 'Phép cộng, phép trừ (có nhớ) trong phạm vi 100', icon: '🚀', mau: '#3DB9F5', hk: 1, bai: [
      B(19, 'Phép cộng (có nhớ) số có hai chữ số với số có một chữ số', 10, ['cong_nho_21']),
      B(20, 'Phép cộng (có nhớ) số có hai chữ số với số có hai chữ số', 11, ['cong_nho_22']),
      B(21, 'Luyện tập chung', 11, ['cong_nho_21', 'cong_nho_22', 'lv100a'], { wp: true }),
      B(22, 'Phép trừ (có nhớ) số có hai chữ số cho số có một chữ số', 12, ['tru_nho_21']),
      B(23, 'Phép trừ (có nhớ) số có hai chữ số cho số có hai chữ số', 13, ['tru_nho_22']),
      B(24, 'Luyện tập chung', 14, ['cong_tru_100', 'lv100', 'chon_phep'], { wp: true }),
    ] },
    { id: 5, ten: 'Làm quen với hình phẳng', icon: '📐', mau: '#FFB627', hk: 1, bai: [
      B(25, 'Điểm, đoạn thẳng, đường thẳng, đường cong, ba điểm thẳng hàng', 14, ['loai_duong', 'thang_hang']),
      B(26, 'Đường gấp khúc. Hình tứ giác', 15, ['gap_khuc', 'tu_giac']),
      B(27, 'Thực hành gấp, cắt, ghép, xếp hình. Vẽ đoạn thẳng', 15, ['tu_giac', 'loai_duong']),
      B(28, 'Luyện tập chung', 15, ['loai_duong', 'thang_hang', 'gap_khuc', 'tu_giac']),
    ] },
    { id: 6, ten: 'Ngày – giờ, giờ – phút, ngày – tháng', icon: '⏰', mau: '#FF5E7E', hk: 1, bai: [
      B(29, 'Ngày – giờ, giờ – phút', 16, ['doc_gio', 'ngay_gio', 'gio_chieu'], { game: 'clock' }),
      B(30, 'Ngày – tháng', 16, ['lich']),
      B(31, 'Thực hành và trải nghiệm xem đồng hồ, xem lịch', 16, ['doc_gio', 'lich'], { game: 'clock' }),
      B(32, 'Luyện tập chung', 17, ['doc_gio', 'ngay_gio', 'gio_chieu', 'lich']),
    ] },
    { id: 7, ten: 'Ôn tập học kì 1', icon: '🏆', mau: '#23A6A0', hk: 1, on: true, bai: [
      B(33, 'Ôn tập phép cộng, phép trừ trong phạm vi 20, 100', 17, ['bang_cong_tru', 'cong_tru_100', 'tinh_2dau', 'lv100', 'chon_phep'], { wp: true }),
      B(34, 'Ôn tập hình phẳng', 18, ['loai_duong', 'thang_hang', 'gap_khuc', 'tu_giac']),
      B(35, 'Ôn tập đo lường', 18, ['kg', 'lit', 'doc_gio', 'lich', 'lv_kgl']),
      B(36, 'Ôn tập chung', 18, ['so100_sosanh', 'bang_cong_tru', 'cong_tru_100', 'gap_khuc', 'doc_gio', 'lv100']),
    ] },
    { id: 8, ten: 'Phép nhân, phép chia', icon: '🍭', mau: '#FF7EB6', hk: 2, bai: [
      B(37, 'Phép nhân', 19, ['y_nghia_nhan']),
      B(38, 'Thừa số, tích', 19, ['thua_so_tich']),
      B(39, 'Bảng nhân 2', 20, ['bang_nhan_2']),
      B(40, 'Bảng nhân 5', 20, ['bang_nhan_5']),
      B(41, 'Phép chia', 21, ['y_nghia_chia']),
      B(42, 'Số bị chia, số chia, thương', 21, ['thanh_phan_chia']),
      B(43, 'Bảng chia 2', 21, ['bang_chia_2']),
      B(44, 'Bảng chia 5', 22, ['bang_chia_5']),
      B(45, 'Luyện tập chung', 22, ['nhan_chia_25', 'lv_nhanchia', 'thua_so_tich', 'thanh_phan_chia']),
    ] },
    { id: 9, ten: 'Làm quen với hình khối', icon: '🧊', mau: '#4FC3D9', hk: 2, bai: [
      B(46, 'Khối trụ, khối cầu', 23, ['hinh_khoi']),
      B(47, 'Luyện tập chung', 23, ['hinh_khoi', 'tu_giac']),
    ] },
    { id: 10, ten: 'Các số trong phạm vi 1000', icon: '🏰', mau: '#8C6CF0', hk: 2, bai: [
      B(48, 'Đơn vị, chục, trăm, nghìn', 24, ['dv_chuc_tram'], { game: 'blocks' }),
      B(49, 'Các số tròn trăm, tròn chục', 24, ['tron_tram_chuc']),
      B(50, 'So sánh các số tròn trăm, tròn chục', 25, ['tron_tram_chuc']),
      B(51, 'Số có ba chữ số', 25, ['so3cs'], { game: 'blocks' }),
      B(52, 'Viết số thành tổng các trăm, chục, đơn vị', 26, ['tong_tcd']),
      B(53, 'So sánh các số có ba chữ số', 26, ['sosanh1000', 'tia_so_1000']),
      B(54, 'Luyện tập chung', 27, ['so3cs', 'tong_tcd', 'sosanh1000', 'tia_so_1000']),
    ] },
    { id: 11, ten: 'Độ dài và đơn vị đo độ dài. Tiền Việt Nam', icon: '📏', mau: '#F2994A', hk: 2, bai: [
      B(55, 'Đề-xi-mét. Mét. Ki-lô-mét', 27, ['do_dai']),
      B(56, 'Giới thiệu tiền Việt Nam', 27, ['tien'], { game: 'shop' }),
      B(57, 'Thực hành và trải nghiệm đo độ dài', 28, ['do_dai', 'gap_khuc']),
      B(58, 'Luyện tập chung', 28, ['do_dai', 'tien', 'lv_dodai_tien'], { wp: true }),
    ] },
    { id: 12, ten: 'Phép cộng, phép trừ trong phạm vi 1000', icon: '🎡', mau: '#2DB57A', hk: 2, bai: [
      B(59, 'Phép cộng (không nhớ) trong phạm vi 1000', 28, ['cong_kn1000']),
      B(60, 'Phép cộng (có nhớ) trong phạm vi 1000', 29, ['cong_nho1000']),
      B(61, 'Phép trừ (không nhớ) trong phạm vi 1000', 29, ['tru_kn1000', 'lv1000n']),
      B(62, 'Phép trừ (có nhớ) trong phạm vi 1000', 30, ['tru_nho1000']),
      B(63, 'Luyện tập chung', 31, ['cong_tru_1000', 'lv1000'], { wp: true }),
    ] },
    { id: 13, ten: 'Làm quen với yếu tố thống kê, xác suất', icon: '🎲', mau: '#E65A9A', hk: 2, bai: [
      B(64, 'Thu thập, phân loại, kiểm đếm số liệu', 31, ['kiem_dem']),
      B(65, 'Biểu đồ tranh', 31, ['kiem_dem']),
      B(66, 'Chắc chắn, có thể, không thể', 32, ['kha_nang']),
      B(67, 'Thực hành và trải nghiệm thu thập, phân loại, kiểm đếm số liệu', 32, ['kiem_dem', 'kha_nang']),
    ] },
    { id: 14, ten: 'Ôn tập cuối năm', icon: '👑', mau: '#F2C230', hk: 2, on: true, bai: [
      B(68, 'Ôn tập các số trong phạm vi 1000', 32, ['so3cs', 'tong_tcd', 'sosanh1000']),
      B(69, 'Ôn tập phép cộng, phép trừ trong phạm vi 100', 33, ['bang_cong_tru', 'cong_tru_100', 'lv100']),
      B(70, 'Ôn tập phép cộng, phép trừ trong phạm vi 1000', 33, ['cong_tru_1000', 'nham_tron', 'lv1000'], { wp: true }),
      B(71, 'Ôn tập phép nhân, phép chia', 34, ['nhan_chia_25', 'lv_nhanchia']),
      B(72, 'Ôn tập hình học', 34, ['loai_duong', 'thang_hang', 'gap_khuc', 'tu_giac', 'hinh_khoi']),
      B(73, 'Ôn tập đo lường', 35, ['kg', 'lit', 'do_dai', 'tien', 'doc_gio', 'lich']),
      B(74, 'Ôn tập kiểm đếm số liệu và lựa chọn khả năng', 35, ['kiem_dem', 'kha_nang']),
      B(75, 'Ôn tập chung', 35, ['so3cs', 'cong_tru_1000', 'nhan_chia_25', 'do_dai', 'lv_tong_hop']),
    ] },
  ];
  // Tra cứu
  TV.allBai = () => TV.CT.flatMap((c) => c.bai.map((b) => Object.assign({ cd: c }, b)));
  TV.findBai = (so) => TV.allBai().find((b) => b.so === so);
  TV.baiOfWeek = (w) => { const all = TV.allBai(); return all.filter((b) => b.tuan <= w).pop() || all[0]; };
  // Đề kiểm tra: kĩ năng theo học kì
  TV.DE = {
    hk1: { ten: 'Kiểm tra cuối học kì 1', sk: ['so100_sosanh', 'lien_truoc_sau', 'thanh_phan', 'bang_cong_tru', 'cong_tru_100', 'tinh_2dau', 'lv100', 'lv20_ss', 'kg', 'lit', 'gap_khuc', 'loai_duong', 'tu_giac', 'doc_gio', 'lich', 'lv_kgl'] },
    hk2: { ten: 'Kiểm tra giữa học kì 2', sk: ['y_nghia_nhan', 'bang_nhan_2', 'bang_nhan_5', 'bang_chia_2', 'bang_chia_5', 'lv_nhanchia', 'hinh_khoi', 'so3cs', 'tong_tcd', 'sosanh1000', 'tron_tram_chuc', 'thanh_phan_chia'] },
    nam: { ten: 'Kiểm tra cuối năm', sk: ['so3cs', 'sosanh1000', 'tong_tcd', 'cong_tru_100', 'cong_tru_1000', 'nham_tron', 'nhan_chia_25', 'lv_nhanchia', 'lv1000', 'lv100', 'do_dai', 'tien', 'doc_gio', 'lich', 'gap_khuc', 'hinh_khoi', 'kiem_dem', 'kha_nang'] },
  };
})();
