# 单文件版本约定

- 本目录独立存放 HTML 版本，不修改 Android 工程、现有游戏源码和 CI。
- `export_html.py` 使用 Python 标准库，从现有游戏源码与 manifest 生成 `LuLuRun.html`；所有适配仅作用于导出内容。
- `LuLuRun.html` 为可直接离线打开的交付文件，包含样式、脚本、清单与图片；更新时重新导出，不手工修改生成内容。
- 不复制维护第二套帧表；资源路径、锚点和播放参数均取自原始 manifest。
- `README.md` 记录生成和使用方式；临时验证文件与日志放在 `/tmp/lulur-run-*`，不存入本目录。
