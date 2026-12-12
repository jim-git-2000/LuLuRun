# 噜噜跑跑 · 单文件版

用支持本地 HTML 的浏览器打开 `LuLuRun.html` 即可离线游玩。分享时只需这一个文件，里面包含脚本、样式、三份清单和 37 张图片。与 Android APK 分别保存进度。

左右滑动换道，上滑跳跃，下滑滑行，双击或点滑板开启保护。设置中可开启屏幕方向键。电脑支持方向键、WASD、空格跳跃、B 使用滑板和 Esc 返回。

在项目根目录运行 `python3 standalone/export_html.py` 重新生成，再用 `python3 scripts/check_browser.py --standalone` 在已有的 Firefox 环境检查。导出器仅使用 Python 标准库，直接读取原清单，在内存中替换资源读取路径并计算脚本与样式摘要。

文件管理器的文本预览无法运行游戏。浏览器禁用本地存储时，本次进度只在当前页面保留。
