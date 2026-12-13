# LuLu 背面跑酷动作

噜噜的 16 张背面跑酷帧于 2026-10-05 生成，噜妹的 12 张于 2026-12-13 生成。使用内置 `image_gen`，保留原始 1254 × 1254 RGBA PNG。完整逐帧提示词见 [PROMPT.md](PROMPT.md)。

## 造型参考

- 噜妹的正面、服装和背影来自用户工作区的 `LuLuCamera/assets/characters/lulu_b.png` 和 `Snipaste_2026-12-12_23-13-02.png`。以 `lulu_run_01.png` 为首帧姿势参考，保留粉色荷叶边帽、橘子与白环、绿芽、连体衣、背后蝴蝶结和小黄尾巴。滑行姿势另外参考 `lulu_slide_02.png`。

- 项目已有正面待机图：`pet/lulu_idle_0001.png`，身份及颜色参考，来源见 [pet/SOURCE.md](../pet/SOURCE.md)。保留金黄色皮肤、橙色头顶造型、橙色短裤及短圆四肢。
- [新浪「水豚噜噜动态表情包」](https://k.sina.com.cn/article_2393857144_p8eaf5c78027013u8u.html)：公开可浏览图集。实际查看并用于首帧生成的是[首张背影缩略图](https://k.sinaimg.cn/n/sinakd20108/0/w400h400/20251020/303e-gif5b8d73c297b4edfb7a54a83a2901c9e8.gif/w160h120hdp.jpg)，用于背部轮廓参考。
- [堆糖「水豚噜噜」图集](https://www.duitang.com/album/?id=124943451)：检索到的补充参考入口；未将其中图片打包进游戏。

上述公开页面可免费浏览，但本次未发现其提供免费商用或再分发许可。网页原图仅作参考，未随 APK 分发；AI 重绘不等于获得角色 IP 授权，正式对外发行仍由项目所有者确认角色及已有素材的使用权。

## 动作与维护

- `lulu_run_01.png` 至 `lulu_run_08.png`：左右交替奔跑。文件编号保留生成身份，循环顺序按腿部衔接调整，见 [manifest.json](manifest.json) 的 `lulu.groups.run`。
- `lulu_jump_01.png` 至 `lulu_jump_04.png`：起跳、收腿、腾空、落地。
- `lulu_slide_01.png` 至 `lulu_slide_04.png`：进入低姿、俯身滑行、保持、恢复。第 3、4 帧分别以第 2、1 帧再生成，避免保持阶段突然站起。
- `lumei_run_01.png` 至 `lumei_run_04.png`：一侧的落脚、收腿、并步和腾空，后半周期按 `lumei.groups.run` 中的 `mirrorOf` 以相反方向摆臂迈步。左右镜像在绘制时完成，复用同一份缓存。
- `lumei_jump_01.png` 至 `lumei_jump_04.png` 和 `lumei_slide_01.png` 至 `lumei_slide_04.png`：独立的背面跳跃和滑行。每帧通过 `scale` 等比例调整到与噜噜相近的动作高度。
- `manifest.json` 是画布尺寸、文件顺序、锚点、有效像素边界、SHA-256、步幅和动作阶段的唯一来源。`bounds` 使用透明度至少 64 的像素边界，右边界和下边界不包含在区域内。

奔跑帧保持共同身体基准，允许抬脚和腾空，不逐帧强行把最低像素贴地；跳跃前三帧沿用该基准，落地和滑行使用接地锚点。游戏不再额外叠加周期性上下抖动。动画播放与加载机制见[实现说明](../../../../../../docs/IMPLEMENTATION.md)。
