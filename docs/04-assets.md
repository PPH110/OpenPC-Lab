# 硬件模型规范 · OPL-01

[项目首页](../README.md) · [架构](03-architecture.md) · [验收](05-delivery.md)

## 第一台教学主机

通用 ATX 主板 305 × 244 mm，机箱后窗提供两处螺丝固定点。双槽显卡外廓目标 280 × 120 × 40 mm，单路 8 针 PCIe 辅助供电，独立视频线，传统插槽端卡扣。以上为虚构训练配置。初版自行构建外壳和机械件，外观避免厂商商标。若后续采用 12 针显卡模型，必须同步替换连接器、教学内容和供电规则。

| 部件 | 建模方式 | 必须单独操作或定位 |
| --- | --- | --- |
| 机箱与后窗 | 程序化板材，Blender 倒角 | 侧板、固定孔 A/B、视频线出线口 |
| 主板 | 参数化 PCB 与插槽 | PCIe 挂点、卡扣轴心、卡扣命中区、VGA 灯 |
| 显卡 | Blender 外壳，参数化金手指与挡板 | 插接基准、挡板孔、供电座、视频口、两组风扇转子 |
| 螺丝 | 可共享几何，独立实体 | 轴线、头部命中区、退出行程、托盘位置 |
| 连接线 | 独立插头 + 动态曲线 | 键位、插入方向、释放扣、插接与停放姿态 |
| 背景部件 | 低面数程序化几何 | 仅标识，后续分批开放操作 |

## 交付契约

采用右手系、+Y 朝上、+Z 为正面，规格表使用 mm，导入时只转换一次，世界单位 m。每个装配根节点缩放为 1，轴心在实际转轴上。GLB 里的空节点用于挂点和镜头，相对定向不能丢失。模型名区分大小写，同一装配根下唯一。

| 节点示例 | 约定 |
| --- | --- |
| `VIS_GPU_Body` | 只承担外观，可合并静态网格 |
| `MOUNT_PCIe_X16`、`MOUNT_GPU_Edge` | 对齐插槽和金手指，明确局部插拔轴 |
| `PIVOT_PCIe_Latch` | 旋转父节点，卡扣可见网格和命中区均为其子节点 |
| `FASTENER_GPU_A`、`FASTENER_GPU_B` | 后窗固定孔，独立于显卡网格 |
| `PORT_GPU_Aux8`、`PORT_GPU_Video` | 核对接头类型、方向和占用 |
| `HIT_Latch`、`COL_GPU_Body` | 交互区域与阻挡几何独立，不参与正常渲染 |
| `CAM_Latch`、`LED_VGA`、`ROTOR_GPU_01` | 特写、指示灯、旋转组件 |

源模型 → 标尺校准 → 拆活动件 → 建挂点与碰撞体 → GLB → 选择性压缩 → 核对层级与对齐。保护空节点、extras、动画目标和独立材质。只合并不会相对运动的网格。首版建议挂点对齐误差不超过 0.5 mm，角度不超过 1°，为虚拟装配验收容差。

## 来源与授权

本阶段样稿图形为内嵌原创 SVG，未引入第三方模型。以下均为候选参考。引入前记录原始链接、作者、许可证链接、版本或哈希、前人修改与本次修改。保留许可文本，构建时缺少记录即报错。代码许可与资产许可分别管理。

- [PC Anatomy](https://github.com/Yoosseph/pc-anatomy) 和 [3D Build Lab](https://github.com/ytlig/3d-build-lab) 的 MIT 代码可参考几何生成，复用时保留声明并统一比例。
- [Build State Studio](https://github.com/leechleech04/webMCP-project/tree/main/public/assets) 的基础低模逐件核对 CC0，适合灰盒。精细资产单独审查。
- [Custom PC Builder 资产清单](https://github.com/Jacob-Baker-Git/CustomPc/blob/main/public/models/README.md) 和 [Eniun](https://www.eniun.com/pclab/en/about-pc-lab/) 的 CC BY 素材须按原始许可署名、链接、标记改动。品牌和标志另行处理。
- [glTF 规范](https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc) 与 [压缩时保护空节点](https://gltf-transform.dev/modules/functions/interfaces/PruneOptions)。
