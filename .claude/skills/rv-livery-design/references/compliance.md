# 申报与施工前合规核对

## 路由

- 中国大陆新车产品准入/首次登记：向厂家索取具体整车型号、公告批次和同配置图片，确认设计与批准资料及出厂实车是否一致、是否需纳入选装或变更。查 [工信部查询入口](https://wap.miit.gov.cn/jgsj/zbys/gzdt/art/2019/art_0dad606713eb4430b110161999462773.html)、[工信部令第50号](https://www.miit.gov.cn/zcfg/jdcjxl/art/2018/art_72a4ad7ff2304a8c83199eac43f276fe.html) 及当前配套要求。这一路由不能用“车管所改色备案”替代厂家一致性审查；核对生产日期和当时适用版本。
- 中国大陆已登记车辆：以行驶证车型、登记外观与登记地口径为准。[公安部令第164号第16–17条](https://www.moj.gov.cn/pub/sfbgw/flfggz/flfggzbmgz/202305/t20230509_478410.html) 涉及改变车身颜色的变更登记；改变车身颜色的，条文规定变更后十日内申请。贴饰是否构成变更按实车和有权部门口径，不把特定地方的比例当全国通用。标识/车身广告不得影响安全驾驶，见[实施条例第13条](https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_92d27a3736be4585af2357930349374c.html)。
- 中国大陆专用标识：[道路交通安全法第15条](https://jtgl.beijing.gov.cn/jgj/jgxx/flfg/fl/205308/index.html) 限制其它机动车使用警车、消防车、救护车、工程救险车专用或相似标志图案、警报器或标志灯具。这里是**工程救险车及相似专用标识**，不是一律禁止橙色、普通工程车辆审美或所有双色。组合与整体近似性才是要核查的问题。
- 英国：以使用地和车辆类别核验；[DVLA V5C](https://www.gov.uk/change-vehicle-details-registration-certificate) 列有车辆颜色变更更新事项；[Road Vehicles Lighting Regulations 第11条](https://www.legislation.gov.uk/uksi/1989/1796/regulation/11) 涉及特定灯光及反光方向，[第16条](https://www.legislation.gov.uk/uksi/1989/1796/regulation/16) 涉及蓝色警戒灯及类似装置。它们不是对一切普通蓝色膜的禁令；仿公共服务图案需查当地专门规则。
- 美国：按使用州/地区官方 DMV、交通法规和车型确认颜色登记及专用外观限制；[49 CFR §571.108](https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.108) 是灯、反光装置及相关设备的联邦入口，不提供普通 RV 拉花的全国批准。按实际类别、用途、尺寸/质量查具体适用条款，不把卡车、挂车或商业车规则直接套到房车。
- 其它国家/跨境：分别查注册地和拟行驶地的现行官方法、技术标准、登记指南及主管部门书面解释。记录国家、省州城市、车辆类型与用途、初登或在用改色，标出未查清的地方规则；不作全球通用承诺。

来源入口查阅：2026-11-27；每次申报重查正文、适用范围、生效日期及正式后续修订；征求意见稿不当现行法。

## 核对表

1. 避免普通车辆仿警务、消防、医疗、工程救险或当地道路维护专用身份：警示棋盘/荧光人字纹/斜条、识别字样、服务编号、官方徽章、蓝色标志灯等组合。命中近似时，是设计阻断，不靠改名或降饱和擦边。单色橙条不自动判禁；以适用规定和整车视觉为准。
2. 逐板排除玻璃、原车灯、反射器、牌照和照明、识别标识、传感器及开口；保留实际门缝和必要操作空间，不以画图代替测量；非本轮批准的零件不加到施工单。
3. 需要算面积时，先取得当地分母与计量口径。持可校准的板件/曲面数据，列每板有效 m²、已覆盖并集 m²、分母范围和排除处理；两种颜色重叠只算一次。粘贴覆盖和可见改色是不同问题，按规则分别计。四视图像素比例只能做概念观察，不能代替板件实测。不套用固定 30%。
4. 材料与颜色：绿/橙设计是否可用取决于最终膜材、夜间反光或照明效果、安装位置与整体身份近似性。标准样和实车对比；反光、发光、镜面等单独核验适用规则。确认第三方图形、字体、品牌的实车复制及传播权限。
5. 预核验资料包：精确配置 ID 与可追溯版本、四视图加拐角特写、清洁无标记正稿、原外观参考、板件覆盖表、色/膜样及参数、禁贴区/独立可拆贴花图、素材授权清单、主管部门/厂家书面核验记录。每条记录注明来源链接、条文、辖区/类别、版本/生效日、核验日期、结论与缺项。没有确认则不提交、不裁膜，不在作品上写“合规”或“已批准”。

## 机器预核验输入

用 UTF-8 JSON。以下只是未完成的占位样例，不是车主资料。布尔项缺失或未验证填写 `null`，不得为了通过检查把未知写成 `true`。

```json
{
  "jurisdiction": "中国大陆 / 登记地待核实",
  "vehicle_model": null,
  "vehicle_class": "旅居车",
  "stage": "first_registration",
  "evidence": [],
  "protected_zones_clear": null,
  "resembles_reserved_livery": null,
  "finish_reviewed": null,
  "rights_reviewed": null,
  "area_required": null,
  "area": null
}
```

`stage` 取 `concept` / `first_registration` / `registered_wrap`。条目 `evidence` 用 `authority`、`url`、`scope`、`checked_on`、`finding`。必需面积时 `area` 提供 `method = measured_panels`、`denominator_m2`、`covered_m2`、`denominator_rule`；程序只验数据完整度，不比较法定阈值。固定案例：工程救险相似标志即 blocked；同色普通橙条无证据时 hold、不是 blocked；精确型号与文档完整也最多 ready_for_signoff。不同地方作独立记录，不拼凑一个跨境状态。
