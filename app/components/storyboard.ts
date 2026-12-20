export type Brief = {
  name: string;
  scene: string;
  action: string;
  result: string;
};

export const projects = {
  ball: {
    name: "宠物发光变形球",
    strip: "/agent-pet-light-ball.webp",
    scene: "傍晚的院子里，猫和狗盯着女孩脚下的发光球。",
    action: "女孩一脚把球踩成飞盘，松脚后让它留在地面。",
    detail: "狗爪试探着按住飞盘，彩灯在爪子旁轮流亮起。",
    change: "飞盘弹回球形，狗爪跟着抬起。保留弹起的原声。",
    result: "球向上弹起，猫和狗一起转身追过去。",
  },
  spray: {
    name: "发根蓬松喷雾",
    strip: "/agent-root-volume-spray.webp",
    scene: "在美妆货架前，拨开发缝，露出贴着头皮的发根。",
    action: "从架上拿起黑色喷雾，转动瓶身，让喷头和标签入画。",
    detail: "切到镜前，指尖分出一束头发，对准发根轻按喷头。",
    change: "向上抓揉发根。镜头跟着手指移动，停在发缝上。",
    result: "松开手，在镜前侧过头，展示造型后的发根轮廓。",
  },
};

export const formats = {
  "9:16": "竖屏，主体居中，底部留出字幕空间",
  "16:9": "横屏，主体沿三分线布局，向运动方向留白",
  "1:1": "方形画幅，主体紧凑，四周保留安全边距",
};

const looks = {
  生活实拍: {
    light: "现场自然光，保留环境细节与轻微手持感",
    cameras: ["中景跟拍", "近景切入", "局部特写", "低速跟焦", "全景拉远"],
    beats: [0, 0.15, 0.35, 0.55, 0.8, 1],
  },
  品牌广告: {
    light: "柔和侧逆光，克制的背景色，突出材质与轮廓",
    cameras: ["全景缓推", "侧面滑轨", "微距移焦", "升格慢放", "定机收束"],
    beats: [0, 0.2, 0.35, 0.6, 0.85, 1],
  },
};

export type Settings = {
  look: keyof typeof looks;
  format: keyof typeof formats;
  seconds: number;
  opening: "场景切入" | "结果前置";
  constraint: string;
};

export const initialSettings: Settings = {
  look: "生活实拍",
  format: "9:16",
  seconds: 15,
  opening: "场景切入",
  constraint: "",
};

function describe(text: string) {
  const content = text.trim();
  return /[。！？.!?]$/.test(content) ? content : content + "。";
}

export function planShots(brief: Brief & { detail?: string; change?: string; strip?: string }, settings: Settings) {
  const { look, format, seconds, opening } = settings;
  const { light, cameras, beats } = looks[look];
  const name = brief.name.trim();
  const framing = formats[format];
  const rule = settings.constraint.trim() ? "镜头约束：" + describe(settings.constraint) : "";
  const scenes = [
    ["场景", describe(brief.scene)],
    ["演示", describe(brief.action)],
    ["细节", brief.detail ?? `靠近${name}，重复一次关键动作，只保留主体和接触点。`],
    ["变化", brief.change ?? "保持同一角度，呈现动作前后的变化，避免遮挡主体。"],
    ["结果", describe(brief.result)],
  ];
  const order = opening === "结果前置" ? [4, 0, 1, 2, 3] : [0, 1, 2, 3, 4];
  const times = beats.map((part) => Math.round(part * seconds));
  const shots = order.map((frame, i) => {
    const [label, text] = scenes[frame];
    const camera = cameras[frame];
    const range = `${times[i]}–${times[i + 1]}s`;
    const prompt = `${name}，${format} ${framing}。\n${light}。${camera}，${text}保持产品外观与前后镜头一致。${rule}`;
    return { frame, label, text, camera, range, prompt };
  });

  const instructions = [
    `你是一名${look}分镜导演，负责将商品简报拆成可执行的镜头。`,
    "输入：商品名称、使用场景、演示动作、可见结果。如信息不足，先向用户确认，不推测商品功效。",
    `画面：${format} ${framing}。\n影调：${light}。${rule ? "\n" + rule : ""}`,
    `按「${opening}」组织 ${seconds} 秒成片：\n${shots.map(s => `${s.range} · ${s.label} · ${s.camera}`).join("\n")}`,
    "每镜输出时间段、景别与运镜、具体动作、独立的视频生成提示词。镜头之间保持人物、商品外观和光线连贯，不添加未经证实的宣传语。",
  ].join("\n\n");
  return { name, strip: brief.strip, shots, instructions, settings };
}
