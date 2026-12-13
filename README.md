# 噜噜跑跑 · 橘子海岸

一款竖屏、离线的 Android 三跑道游戏。选带小鸟包的噜噜或戴荷叶边帽的噜妹，从橘子海岸出发，穿过游乐场和夜色港湾。游戏没有广告、内购、账号或网络权限。

首页左下角点 **换角色**，再点 **噜噜** 或 **噜妹**。选中的角色会跑到封面正中，另一位在电车里挥手。两位从第一局起就能选，共用金币、滑板、出发站和成绩。暂停或结算时也能换，游戏会记住上一次选择。

## 下载与安装

打开 [Android APK 构建记录](https://github.com/jim-git-2000/LuLuRun/actions/workflows/android.yml)，选择对应提交的成功构建，在 **Artifacts** 下载 **LuLuRun-Android-debug**。解压后把 `app-debug.apk` 传到 Android 8.0 及以上手机，打开安装。首页热身完成后点 **开始跑跑**。

这是用于[真机验收](docs/ANDROID_ACCEPTANCE.md)的 debug 签名版本。不同构建的调试签名可能不同。遇到签名冲突时，卸载旧版会清空本地存档。工程没有正式签名材料，也不自动发布。

构建页的 **Android-emulator** 包含 Android 15 模拟器截图、WebView 信息和离线操作测试记录，保留 7 天。安装只需下载 **LuLuRun-Android-debug**。

也可以下载 [单文件版](standalone/LuLuRun.html)，用浏览器打开即可试玩。两种版本分别保存记录。

## 操作与得分

| 操作 | 用途 |
| --- | --- |
| 首页、暂停或结算时点「换角色」 | 切换形象，暂停换人保留距离和道具时间 |
| 左右滑动 | 切换一条跑道，绕开大木箱和迎面红色电车 |
| 向上滑动 | 跳过橙白路栏，收集弧线上的金币 |
| 向下滑动 | 钻过蓝色横杆，或在空中提前落地 |
| 跑上绿色坡道 | 登上停靠的车厢，沿车顶收集金币和道具 |
| 双击屏幕或点右下角滑板 | 10 秒内抵挡一次碰撞，用完后充能 22 秒 |
| 左上角暂停键或系统返回键 | 暂停游戏，继续时倒数 3 秒 |

首次跑过 220 米前有动作提示，前两个障碍会在需要操作时短暂减速。**设置** 里可以打开屏幕方向键、关闭背景音乐或静音。

- 每跑 1 米得 1 分，每枚金币得 10 分。两次拾取间隔不超过 2.2 秒时连续计数。收满 10 枚和 20 枚后，后续金币分别得 2 倍和 3 倍分。倍率只影响得分。
- 青色护盾可挡一次碰撞，红色磁铁自动吸取三条跑道上的金币，两者持续 9 秒。同时拥有护盾和滑板时优先消耗滑板。
- 每 450 米切换到下一站。单局跑到 450 米、900 米并结算后，可在首页点站名，选择从 **落日乐园** 或 **星灯港湾** 出发。
- 结算后金币入账。点首页 **滑板** 打开滑板屋，橘子汽水免费，莓莓甜心和星海彗星分别需要 120 和 320 枚金币。解锁一次即可反复切换，保护效果相同。

## 开发与验证

已有 Node 20+ 和 Python 3 时，直接在项目根目录运行，无需安装 npm 依赖。

```bash
npm run check
npm test
python3 standalone/export_html.py
```

使用本地浏览器预览时运行 `python3 -m http.server 8080 --bind 127.0.0.1 --directory app/src/main/assets/game`，然后访问 `http://127.0.0.1:8080`。方向键或 WASD 控制动作，空格跳跃，B 启动滑板，Esc 返回。

已有 Firefox 和 geckodriver 时，运行 `python3 scripts/check_browser.py` 检查游戏流程，添加 `--standalone` 可测试单文件版。下载 APK 后可运行 `python3 scripts/check_apk.py /path/to/app-debug.apk` 对照当前源码检查包内资源。

[GitHub Actions](.github/workflows/android.yml) 负责逻辑测试、资源校验、Android lint 和打包。上传前用 Android SDK 的 `apksigner` 验证签名，对照源码检查包内游戏文件，并将 APK 的 SHA-256 写入构建摘要。推送到 main 或 master、创建拉取请求，或手动运行工作流都能触发构建。项目用 JDK 17、Gradle 8.11.1、Android Gradle Plugin 8.9.2 和 SDK 35。

[实现与维护](docs/IMPLEMENTATION.md) · [场景和角色参考](app/src/main/assets/game/art/SOURCE.md) · [背面动作](app/src/main/assets/game/runner/SOURCE.md) · [正面头像](app/src/main/assets/game/pet/SOURCE.md)
