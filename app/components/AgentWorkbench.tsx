"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Play, RotateCcw, Workflow } from "lucide-react";
import { type Brief, type Settings, initialSettings, planShots, projects } from "./storyboard";
import "./agent-workbench.css";

const views = ["分镜脚本", "视频提示词", "智能体指令"] as const;
type View = (typeof views)[number];
type Project = keyof typeof projects | "custom";
const fields = [
  ["name", "商品名称", "便携咖啡机"],
  ["scene", "使用场景", "清晨，在帐篷旁架起折叠桌"],
  ["action", "演示动作", "倒入热水，按下萃取键"],
  ["result", "可见结果", "咖啡流进玻璃杯，表面浮起一层油脂"],
] as const;

function Choice<T extends string | number>({ title, options, value, change }: {
  title: string;
  options: readonly T[];
  value: T;
  change: (option: T) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="aw-options">
        {options.map(option => (
          <button type="button" key={option} aria-pressed={value === option} onClick={() => change(option)}>
            {option}{typeof option === "number" && " 秒"}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Output({ plan, view }: { plan: ReturnType<typeof planShots>; view: View }) {
  if (view === "智能体指令") return <p className="aw-instructions">{plan.instructions}</p>;
  return (
    <ol className="aw-shots">
      {plan.shots.map((shot, index) => (
        <li key={shot.frame}>
          {plan.strip ? (
            <span className="aw-frame" aria-hidden="true"
              style={{ backgroundImage: `url("${plan.strip}")`, backgroundPositionX: `${shot.frame * 25}%` }} />
          ) : (
            <span className="aw-number" aria-hidden="true">0{index + 1}</span>
          )}
          <div>
            <h4><span>{shot.range}</span>{shot.label} · {shot.camera}</h4>
            <p>{view === "分镜脚本" ? shot.text : shot.prompt}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function AgentWorkbench() {
  const [project, setProject] = useState<Project>("ball");
  const [custom, setCustom] = useState<Brief>({ name: "", scene: "", action: "", result: "" });
  const [settings, setSettings] = useState(initialSettings);
  const [plan, setPlan] = useState(() => planShots(projects.ball, initialSettings));
  const [view, setView] = useState<View>("分镜脚本");
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const output = useRef<HTMLDivElement>(null);
  const brief = project === "custom" ? custom : projects[project];

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 2300);
    return () => window.clearTimeout(timer);
  }, [message]);

  function configure(patch: Partial<Settings>) {
    setSettings({ ...settings, ...patch });
    setDirty(true);
  }

  function reset() {
    setSettings(initialSettings);
    setProject("ball");
    setPlan(planShots(projects.ball, initialSettings));
    setView("分镜脚本");
    setDirty(false);
    setMessage("已恢复示例");
  }

  function run() {
    setPlan(planShots(brief, settings));
    setDirty(false);
    setMessage("已生成 5 个镜头");
    output.current?.focus({ preventScroll: true });
    if (window.matchMedia("(max-width: 860px)").matches || (output.current?.getBoundingClientRect().top ?? 0) < 0) {
      output.current?.scrollIntoView({ block: "start" });
    }
  }

  const { look, format, seconds, opening } = plan.settings;
  const title = `${plan.name} · ${look} · ${seconds} 秒 · ${format} · ${opening}`;
  function asText(tab: View) {
    if (tab === "智能体指令") return plan.instructions;
    return plan.shots.map(s =>
      `${s.range} · ${s.label} · ${s.camera}\n${tab === "分镜脚本" ? s.text : s.prompt}`
    ).join("\n\n");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(asText(view));
      setMessage("已复制");
    } catch {
      setMessage("未能复制，可下载文档");
    }
  }

  function download() {
    const content = [title, ...views.map(v => `${v}\n\n${asText(v)}`)].join("\n\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${plan.name}-分镜方案.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="agent-studio section-space" id="agents" tabIndex={-1} aria-labelledby="agent-title">
      <div className="page-shell">
        <div className="section-heading section-heading--split">
          <h2 id="agent-title">智能体开发</h2>
          <p>把商品短片的创作流程拆成五个镜头，<br />从开场节奏到拍摄指令，按项目重新组合。</p>
        </div>
        <div className="aw">
          <div className="aw-toolbar">
            <Workflow aria-hidden="true" size={23} />
            <h3>分镜工作台</h3>
            <span>本地规则运行</span>
            <button type="button" title="恢复默认示例" aria-label="恢复默认示例" onClick={reset}>
              <RotateCcw size={17} />
            </button>
          </div>
          <div className="aw-grid">
            <form className="aw-settings" onSubmit={e => { e.preventDefault(); run(); }}>
              <label>项目素材
                <select value={project} onChange={e => { setProject(e.target.value as Project); setDirty(true); }}>
                  <option value="ball">{projects.ball.name}</option>
                  <option value="spray">{projects.spray.name}</option>
                  <option value="custom">自定义商品</option>
                </select>
              </label>
              {project === "custom" && fields.map(([key, label, hint]) => (
                <label key={key}>{label}
                  <input required pattern=".*\S.*" maxLength={key === "name" ? 30 : 100}
                    placeholder={hint} value={custom[key]}
                    onChange={e => { setCustom({ ...custom, [key]: e.target.value }); setDirty(true); }} />
                </label>
              ))}
              <Choice title="拍摄风格" options={["生活实拍", "品牌广告"] as const}
                value={settings.look} change={look => configure({ look })} />
              <Choice title="开场策略" options={["场景切入", "结果前置"] as const}
                value={settings.opening} change={opening => configure({ opening })} />
              <Choice title="成片时长" options={[15, 20, 30]}
                value={settings.seconds} change={seconds => configure({ seconds })} />
              <Choice title="画幅比例" options={["9:16", "16:9", "1:1"] as const}
                value={settings.format} change={format => configure({ format })} />
              <label>镜头约束（选填）
                <input value={settings.constraint} maxLength={120} placeholder="如：全片不出现人物正脸"
                  onChange={e => configure({ constraint: e.target.value })} />
              </label>
              <button type="submit" className="aw-run">
                <Play size={16} fill="currentColor" />运行智能体
              </button>
            </form>
            <div ref={output} tabIndex={-1} role="region" aria-label="运行结果" className="aw-output">
              <div className="aw-tabs">
                <div role="group" aria-label="输出内容">
                  {views.map(tab => (
                    <button type="button" key={tab} aria-pressed={tab === view}
                      onClick={() => { setView(tab); setMessage(""); }}>{tab}</button>
                  ))}
                </div>
                <div className="aw-actions">
                  <button type="button" title={`复制${view}`} aria-label={`复制${view}`} onClick={copy}>
                    {message === "已复制" ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                  <button type="button" title="下载完整方案" aria-label="下载完整方案" onClick={download}>
                    <Download size={18} />
                  </button>
                </div>
              </div>
              <div className="aw-summary">
                <span>{title}</span>
                <span role="status">{message || (dirty ? "参数已改，待运行" : "")}</span>
              </div>
              <Output plan={plan} view={view} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
