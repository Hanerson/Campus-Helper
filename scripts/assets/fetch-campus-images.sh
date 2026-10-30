#!/usr/bin/env bash
# 南京大学官网校园实景图片下载脚本
# 为 Campus Helper 前端提供自托管的校园照片（不依赖第三方图床）。
# 图片来源均为南京大学官网 www.nju.edu.cn；仓库中已提交的图片为网页用压缩版
# （最长边 1920px），本脚本拉取的是官网原图，文件名与仓库保持一致。
#
# 用法：在仓库根目录执行 `bash scripts/assets/fetch-campus-images.sh`
#
# 图片来源（source URL -> 本地文件名）：
#   https://www.nju.edu.cn/images/ban2.jpg
#     -> nju-gulou-campus.jpg   鼓楼校区北大楼一带的航拍（同时作为 nju-hero.jpg）
#   https://www.nju.edu.cn/images/417-1.jpg
#     -> nju-xianlin-building.jpg  仙林校区红五星塔楼建筑
#   https://www.nju.edu.cn/__local/5/2A/CC/12184A9F8AEBD0A6E07B91A8BFA_5E124143_472C7.jpg
#     -> nju-campus-courtyard.jpg  校园砖墙庭院中的学生
#   https://www.nju.edu.cn/__local/5/01/F8/6420DE0832856A840B01BF00C76_61B5D62B_3A3F9.jpg
#     -> nju-rock-garden.jpg   教学楼间的“赏石园”庭院
#   https://www.nju.edu.cn/images/jjpic1.png
#     -> nju-gate-emblem.png   砖雕门楼与校徽
#   https://www.nju.edu.cn/images/jjpic2.png
#     -> nju-1919-stone.png    “1919”石刻
#   https://www.nju.edu.cn/images/jjpic3.png
#     -> nju-eaves-autumn.png  飞檐与秋叶
set -euo pipefail
OUT="frontend/public/images/campus"
mkdir -p "$OUT"
base="https://www.nju.edu.cn"
curl -fsSL "$base/images/ban2.jpg"   -o "$OUT/nju-gulou-campus.jpg"
curl -fsSL "$base/images/417-1.jpg"  -o "$OUT/nju-xianlin-building.jpg"
curl -fsSL "$base/__local/5/2A/CC/12184A9F8AEBD0A6E07B91A8BFA_5E124143_472C7.jpg" \
  -o "$OUT/nju-campus-courtyard.jpg"
curl -fsSL "$base/__local/5/01/F8/6420DE0832856A840B01BF00C76_61B5D62B_3A3F9.jpg" \
  -o "$OUT/nju-rock-garden.jpg"
curl -fsSL "$base/images/jjpic1.png" -o "$OUT/nju-gate-emblem.png"
curl -fsSL "$base/images/jjpic2.png" -o "$OUT/nju-1919-stone.png"
curl -fsSL "$base/images/jjpic3.png" -o "$OUT/nju-eaves-autumn.png"
# 主页横幅使用最好的宽幅校园照
cp "$OUT/nju-gulou-campus.jpg" "$OUT/nju-hero.jpg"
echo "downloaded to $OUT"
