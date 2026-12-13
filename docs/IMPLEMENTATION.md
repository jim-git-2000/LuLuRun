# 实现与维护

## 工程边界

[MainActivity](../app/src/main/java/com/lulu/run/MainActivity.java) 在系统 WebView 中拦截本地来源 `https://lulu.local/`，从 APK 的 `assets/game/` 读取页面和资源。应用不申请网络权限，不开放文件或内容提供程序访问。宿主负责竖屏全屏、屏幕安全区、返回键和切后台暂停。

- [core.js](../app/src/main/assets/game/core.js) 处理跑道、动作、道具、得分、动画选帧和存档校正，可直接用 Node 测试。
- [scene.js](../app/src/main/assets/game/scene.js) 在 Canvas 上绘制轨道、车辆、地面和车顶、角色、拾取效果及滑板预览。
- [game.js](../app/src/main/assets/game/game.js) 处理资源加载、菜单、输入、Web Audio 和本地记录。界面结构和样式在 [index.html](../app/src/main/assets/game/index.html) 与 [style.css](../app/src/main/assets/game/style.css)。

## 仿真与绘制

逻辑按每秒 120 步推进，单次更新最多计入 0.1 秒。游戏从 16 米/秒开始，最高为 32 米/秒。跑道横坐标按道宽计，换道会经过中间位置。碰撞采用当时的实际位置。纵向距离 `z` 表示玩家离相遇点还有多远。迎面电车以相对速度系数换算可见车头位置，车头抵达时判定碰撞，车身经过期间禁止从侧面进入。

每排至多占两条跑道，普通障碍排间隔至少 31 米。坡道长 12 米，车顶长 26 米，车尾到下一排留 34 米。角色沿坡道上升，离开支撑面后加速落下。跳跃高度叠加在当前支撑面上，普通金币检查高度，磁铁忽略跑道和高度。场景每 450 米切换，最后 45 米渐变到下一站。出发站只决定沿途风景顺序。

每次开始一局按种子生成路线。首次完成 220 米前，开场依次安排路栏、横杆、木箱、坡道和电车。初次接近路栏与横杆且尚未做出相应动作时，局部放慢仿真，动作生效后恢复。完成引导后重新开局会随机组合开场障碍。

## 输入与保存

触控在移动或抬指时识别滑动，每次手势最多执行一个方向。短距离双击或滑板按钮开启保护。切换页面、暂停或取消触控时丢弃旧手势。失焦、页面隐藏或宿主暂停都会中断跑动和恢复倒数，回来后必须主动继续。菜单内返回先关闭当前菜单。

沿用 `lulu.run.v1` 存储键。`character` 保存 `lulu` 或 `lumei`，旧存档或无效选项回到噜噜。首页、暂停和结算界面共用选角菜单。切换只更新当前形象、封面和头像，保留已有的跑局、成绩、滑板和车站记录。碰撞和主动结束都只结算一次，`pagehide` 只暂停。系统在结算前结束进程会丢失本局进度，清除应用数据或卸载会清除记录。存储写入失败时会提示，当前页面可继续游戏。

## 美术与缓存

- [art 清单](../app/src/main/assets/game/art/manifest.json) 登记两张封面、两张选角图、标题、三张沿途远景、钟楼、店铺、橘树和车头。图标原图另放在 Android 资源目录。[美术说明](../app/src/main/assets/game/art/SOURCE.md) 记录 LuLuCamera 参考与生成提示词。
- [runner 清单](../app/src/main/assets/game/runner/manifest.json) 按角色决定背面动作的文件顺序、原图尺寸、脚底锚点、等比缩放、步幅和阶段。跑动按经过的距离选帧，噜妹用 `mirrorOf` 复用对侧步态。跳跃与滑行按剩余动作时间选帧。
- [pet 清单](../app/src/main/assets/game/pet/manifest.json) 提供噜噜的正面待机头像。噜妹的暂停和结算头像从对应的透明形象图取景。

清单和单张图片分别设有 15 秒超时。最多同时解码两张图，优先载入选中角色的封面，核对原尺寸后建立缓存。28 张跑酷帧缓存边长 320 像素，12 张头像帧边长 192 像素，另 12 张美术按清单等比缩放。52 张绘制缓存按每像素 4 字节约占 36.1 MiB。主画布、图片解码和 GPU 纹理的实际开销需在手机上另测。

## 修改后检查

1. 执行 `npm run check` 和 `npm test`。替换图片时同步记录清单、来源和提示词。
2. 用 `python3 standalone/export_html.py` 重新生成单文件，分别执行 `python3 scripts/check_browser.py` 和 `python3 scripts/check_browser.py --standalone`。截图与日志会保存在 `/tmp/lulur-run-browser-*`。
3. 在[构建流程](../.github/workflows/android.yml)通过后下载该提交的 debug APK。运行 `python3 scripts/check_apk.py /path/to/app-debug.apk` 检查 ZIP、编译清单特征、签名块结构和游戏资源是否逐字节相同。签名块结构检查不能证明签名者身份。
4. CI 单独构建[Android 测试包](../app/src/androidTest/java/com/lulu/run/RunSmokeTest.java)，再次核对 APK 摘要，在[临时 Android 15 模拟器](../scripts/check_emulator.sh)开启飞行模式，检查启动、选角与换人、静音、触摸开跑、滑板、系统返回暂停、倒计时、结算存档和重试。`Android-emulator` 附件包含测试截图和结果，测试代码不打进游戏。
5. 按[真机验收](ANDROID_ACCEPTANCE.md)在 Android 上检查安装、输入、后台恢复和连续运行。
