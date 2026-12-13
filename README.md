# Website album "Chơi vơi" — bản tĩnh cho GitHub Pages

Chỉ gồm HTML, CSS, JavaScript và file dữ liệu. Không cần cài đặt hay build.

## Cấu trúc
```
index.html
css/style.css
js/            store.js · player.js · views.js · main.js
data/
  tracks.json  ← danh sách bài hát (tên, thứ tự, file nhạc, lời, câu chuyện, màu)
  merch.json   ← sản phẩm merch
assets/
  artwork/     artwork-wide.webp (banner) · cover.webp (bìa album)
  audio/       file MP3 (tên không dấu, ví dụ nang.mp3)
  merch/       hình sản phẩm
```

## Việc thường làm (sửa trực tiếp trên GitHub)
Mở file trong kho GitHub, bấm biểu tượng bút chì (Edit), sửa xong bấm **Commit changes**. Web tự cập nhật sau khoảng 1 phút.

**Đổi tên nghệ sĩ / mô tả album:** sửa `data/tracks.json`, phần `"album"`: `"artist"`, `"description"`.

**Đổi thứ tự bài hát:** trong `data/tracks.json`, mỗi bài là một khối `{ ... }` trong `"tracks"`. Cắt cả khối đó và dán sang vị trí mới. Thứ tự trong file chính là thứ tự trên web. Nhớ giữ dấu phẩy giữa các khối, khối cuối cùng không có dấu phẩy.

**Thêm file nhạc cho bài đã có tên:**
1. Đặt tên file MP3 không dấu, ví dụ `an-tinh.mp3`, tải vào thư mục `assets/audio/`.
2. Trong `tracks.json`, ở bài đó sửa `"src": null` thành `"src": "assets/audio/an-tinh.mp3"` và điền `"duration"` là số giây (ví dụ bài 3 phút 20 giây thì ghi `200`).

**Thêm lời bài hát / câu chuyện sáng tác:** điền vào `"lyrics"` và `"story"`. Xuống dòng bằng `\n`.

**Artwork riêng cho từng bài:** tải ảnh vào `assets/artwork/` rồi ghi `"art": "assets/artwork/ten-file.webp"`. Chưa có thì web dùng bìa album.

**Đổi màu nhận diện của bài:** sửa `"color"` (mã màu dạng `#ff5fb7`).

**Thêm bài mới:** sao chép một khối bài trong `tracks.json`, đổi `id` (chữ thường, không dấu, không trùng), `title` và các trường còn lại.

**Merch:** sửa `data/merch.json` tương tự. Hình đặt trong `assets/merch/`, ghi là `"static:assets/merch/ten-file.webp"`. Danh mục hợp lệ nằm trong `"categories"`.

## Lưu ý
- Kho GitHub phải là **Public** để dùng Pages miễn phí, nên mọi người có thể tải file MP3.
- Tải lên bằng trình duyệt: tối đa 25 MB mỗi file và 100 file mỗi lần.
- Khi sửa JSON, chỉ cần sai một dấu phẩy hoặc ngoặc là web không tải được danh sách bài. Nếu web trắng sau khi sửa, kiểm tra lại file JSON (dán vào jsonlint.com để tìm lỗi).
