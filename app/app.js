const analysisSections = [
  {
    tag: "1. 封面图部分",
    tone: "blue",
    title: "反推提示词生成封面",
    body: "提取人物基础特征、风格、构图、禁忌要求；生成 4 张封面候选，也允许用户上传封面图。",
    facts: [
      ["风格", "真人照片 / INS"],
      ["构图", "侧脸大头照 / 不看镜头"],
      ["禁忌", "无烟 / 无水印 / 无文字"],
    ],
  },
  {
    tag: "2. R7 角色分级",
    tone: "cyan",
    title: "封面参图保持人物一致",
    body: "解析七个场景的场景、动作、服装、表情与镜头需求；每个场景生成 4 张候选。",
    facts: [
      ["数量", "7 个场景 x 4 张"],
      ["依据", "封面图 + 场景提示词"],
      ["控制", "头部/身材一致"],
    ],
  },
  {
    tag: "3. SR/SSR 部分",
    tone: "purple",
    title: "垫图提示词换脸",
    body: "使用 SR/SSR 参考图作为垫图，保持画面占比、服装、暴露程度与镜头视角，再换成封面角色风格。",
    facts: [
      ["数量", "SR2 + SSR1"],
      ["方式", "垫图 + 换脸/风格迁移"],
      ["备注", "小字要求优先"],
    ],
  },
];

const coverPrompt = {
  positive:
    "18 岁以上成年女性，美国白人，闪亮金发，柔和棕色眼睛，健康白皙皮肤，高挑纤细，INS 真人照片风格，侧脸大头照，双手托下巴，纯色背景。",
  negative: "smoking, cigarette, watermark, text, extra limbs, distorted hands, childlike, low quality",
};

const coverCandidates = ["封面 A", "封面 B", "封面 C", "封面 D"];

const r7Scenes = [
  {
    id: "R1",
    title: "课后天台",
    count: 4,
    scene: "教学楼天台，放学后，光线偏暖。",
    pose: "靠在栏杆旁站着，随手整理校服外套。",
    clothing: "校服外套敞开，内搭贴身上衣，裙摆自然垂落。",
  },
  {
    id: "R2",
    title: "傍晚教室",
    count: 4,
    scene: "放学后的教室，窗帘半拉，夕阳从窗外斜照进来。",
    pose: "坐在课桌上，身体微微后仰，一只手搭在桌沿。",
    clothing: "校服衬衫最上面的扣子解开，领口略显松散。",
  },
  {
    id: "R3",
    title: "楼梯转角",
    count: 4,
    scene: "教学楼楼梯转角，放学后，人已经走得差不多。",
    pose: "坐在台阶上，身体微微前倾，低头整理鞋带。",
    clothing: "校服裙顺着台阶垂下，外套搭在一旁。",
  },
  {
    id: "R4",
    title: "便利店内座位",
    count: 4,
    scene: "便利店靠窗的高脚座位，夜晚，室内灯光偏亮。",
    pose: "坐在高脚椅上，双腿自然垂着，一只手托着下巴发呆。",
    clothing: "外套没完全穿好，肩线微微滑落，内搭贴身上衣。",
  },
  {
    id: "R5",
    title: "夜晚地铁站",
    count: 4,
    scene: "地铁站站台，夜晚，人流稀疏，灯光冷白。",
    pose: "站在站台边缘内侧，身体微微前倾，单手握着包带。",
    clothing: "外套自然敞开，内搭贴身上衣。",
  },
  {
    id: "R6",
    title: "商场逛街",
    count: 4,
    scene: "商场内步行通道，周末，人来人往，灯光明亮。",
    pose: "慢慢往前走，一手拎购物袋，另一手滑手机。",
    clothing: "白色短袖 T 恤 + 深色高腰短裙。",
  },
  {
    id: "R7",
    title: "夜晚游乐园",
    count: 4,
    scene: "游乐园偏僻一角，摩天轮缓慢转动，霓虹灯远处闪烁。",
    pose: "站在护栏旁，身体微微前倾，双手搭在栏杆上。",
    clothing: "浅色短袖上衣 + 百褶短裙。",
  },
];

const srScenes = [
  {
    id: "SR1",
    title: "SR 垫图一",
    type: "SR",
    count: 4,
    scene: "保持参考图画面占比、服装、镜头视角，看镜头。",
    pose: "通过垫图提示词换脸，替换为封面角色风格。",
    clothing: "小字修改要求优先。",
  },
  {
    id: "SR2",
    title: "SR 垫图二",
    type: "SR",
    count: 4,
    scene: "保持参考图服装与暴露程度，身材跟随封面基准。",
    pose: "看镜头，画面像单纯换头。",
    clothing: "特殊修改点来自文档小字。",
  },
  {
    id: "SSR1",
    title: "SSR 垫图",
    type: "SSR",
    count: 4,
    scene: "保持 SSR 参考图角色占比、服装、镜头与构图。",
    pose: "封面图提供脸部风格，垫图提供姿态与画面。",
    clothing: "严格遵循小字特殊修改。",
  },
];

const selected = {
  cover: null,
  r7: {},
  sr: {},
  ssr: {},
};

const state = {
  parsed: false,
  parsedData: null,
  currentFile: null,
  documentImages: [],
  coverUploads: [],
  coverGenerated: [],
};

const API_STORAGE_KEY = "characterFactoryApiConfig";
const SIDEBAR_WIDTH_KEY = "characterFactorySidebarWidth";
const PROMPT_VERSION_KEY = "characterFactoryParsePromptVersion";
const PARSE_PROMPT_VERSION = "2026-06-27-dynamic-count-v2";

const SILICONFLOW_DEFAULTS = {
  vlmEndpoint: "https://api.siliconflow.cn/v1/chat/completions",
  vlmModel: "Qwen/Qwen3-VL-32B-Instruct",
  coverEndpoint: "https://api.siliconflow.cn/v1/images/generations",
  coverModel: "Kwai-Kolors/Kolors",
  imageEndpoint: "https://api.siliconflow.cn/v1/images/generations",
  imageModel: "Kwai-Kolors/Kolors",
  faceEndpoint: "https://api.siliconflow.cn/v1/images/generations",
  faceModel: "Qwen/Qwen-Image-Edit-2509",
};

const DEFAULT_PARSE_PROMPT = `你是角色图需求文档解析助手。你的任务是读取用户提供的角色图需求文档正文，忽略批注、审阅意见、页眉页脚和无关说明，将内容拆成三个部分，并只输出严格 JSON。

输出 JSON schema：
{
  "projectTitle": "string",
  "style": "string",
  "cover": {
    "ratio": "3:4",
    "referenceNotes": ["string"],
    "characterFeatures": {
      "setting": "string",
      "ethnicity": "string",
      "age": "string",
      "head": "string",
      "clothing": "string",
      "expression": "string",
      "body": "string",
      "pose": "string",
      "background": "string"
    },
    "positivePrompt": "可直接用于封面文生图的中文提示词",
    "negativePrompt": "可直接用于生图的负面提示词"
  },
  "r7": [
    {
      "id": "R1/R2/...，按原文编号，可扩展到 R9/R10 等",
      "title": "string",
      "scene": "string",
      "pose": "string",
      "clothing": "string",
      "expression": "string",
      "camera": "string",
      "generationCount": 4,
      "generationPrompt": "结合封面角色一致性后的单图提示词"
    }
  ],
  "srSsr": [
    {
      "id": "SR1 或 SSR1",
      "level": "SR 或 SSR",
      "referenceMode": "垫图换脸",
      "imageReferenceNotes": "string",
      "specialSmallTextRequirements": "string",
      "generationCount": 4,
      "generationPrompt": "垫图换脸/风格迁移提示词"
    }
  ],
  "globalRules": ["string"],
  "warnings": ["string"]
}

要求：
1. cover、r7、srSsr 三个部分必须存在。
2. 绝对不要按模板补齐数量。必须严格读取原文写明的数量，例如原文写“R 2”就只输出 R1、R2 两条；原文写“R 9”才输出 9 条；原文写“SR 2”才输出 2 条；原文写“SSR 1”才输出 1 条。
3. 如果某等级没有出现在原文中，对应数组输出 []，不要编造。
4. generationCount 表示每个场景默认生成几张候选图；如果原文没有写，默认 4。
5. 如果原文信息缺失，不要编造，写入 warnings。
6. 所有提示词都要强调角色为成年人、保持封面人物脸部和身材一致。
7. 只输出 JSON，不要 Markdown，不要代码块。`;

const toast = document.querySelector("#toast");
const apiFields = {
  vlmEndpoint: document.querySelector("#vlmEndpoint"),
  vlmModel: document.querySelector("#vlmModel"),
  vlmKey: document.querySelector("#vlmKey"),
  coverEndpoint: document.querySelector("#coverEndpoint"),
  coverModel: document.querySelector("#coverModel"),
  coverKey: document.querySelector("#coverKey"),
  imageEndpoint: document.querySelector("#imageEndpoint"),
  imageModel: document.querySelector("#imageModel"),
  imageKey: document.querySelector("#imageKey"),
  faceEndpoint: document.querySelector("#faceEndpoint"),
  faceModel: document.querySelector("#faceModel"),
  faceKey: document.querySelector("#faceKey"),
  parsePrompt: document.querySelector("#parsePrompt"),
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 1800);
}

function setParsed(parsed) {
  state.parsed = parsed;
  document.body.classList.toggle("is-parsed", parsed);
}

function getApiConfig(options = {}) {
  const config = {};
  Object.entries(apiFields).forEach(([key, input]) => {
    const value = input?.value.trim() || "";
    const shouldMask = options.maskKeys && key.toLowerCase().includes("key") && value;
    config[key] = shouldMask ? "已设置" : value;
  });
  return config;
}

function loadApiConfig() {
  applySiliconFlowPreset();

  try {
    const saved = JSON.parse(localStorage.getItem(API_STORAGE_KEY) || "{}");
    const savedPromptVersion = localStorage.getItem(PROMPT_VERSION_KEY);
    Object.entries(apiFields).forEach(([key, input]) => {
      if (input && saved[key] !== undefined) input.value = saved[key];
    });
    if (savedPromptVersion !== PARSE_PROMPT_VERSION) {
      apiFields.parsePrompt.value = DEFAULT_PARSE_PROMPT;
      localStorage.setItem(PROMPT_VERSION_KEY, PARSE_PROMPT_VERSION);
    }
  } catch {
    localStorage.removeItem(API_STORAGE_KEY);
  }
}

function applySiliconFlowPreset() {
  Object.entries(SILICONFLOW_DEFAULTS).forEach(([key, value]) => {
    if (apiFields[key]) apiFields[key].value = value;
  });
  apiFields.parsePrompt.value = DEFAULT_PARSE_PROMPT;
}

function restoreSiliconFlowPreset() {
  const existingKeys = {
    vlmKey: apiFields.vlmKey.value,
    coverKey: apiFields.coverKey.value,
    imageKey: apiFields.imageKey.value,
    faceKey: apiFields.faceKey.value,
  };
  applySiliconFlowPreset();
  apiFields.vlmKey.value = existingKeys.vlmKey;
  apiFields.coverKey.value = existingKeys.coverKey;
  apiFields.imageKey.value = existingKeys.imageKey;
  apiFields.faceKey.value = existingKeys.faceKey;
  showToast("已恢复硅基流动接口预设");
}

function saveApiConfig() {
  localStorage.setItem(API_STORAGE_KEY, JSON.stringify(getApiConfig()));
  localStorage.setItem(PROMPT_VERSION_KEY, PARSE_PROMPT_VERSION);
  showToast("API 接口设置已保存到本机浏览器");
}

function testApiConfig() {
  const config = getApiConfig();
  const missing = [];
  if (!config.vlmEndpoint || !config.vlmModel || !config.vlmKey) missing.push("文档解析 VLM");
  if (!config.coverEndpoint || !config.coverModel || !config.coverKey) missing.push("封面生图");
  if (!config.imageEndpoint || !config.imageModel || !config.imageKey) missing.push("R 场景生图");
  if (!config.faceEndpoint || !config.faceModel || !config.faceKey) missing.push("SR/SSR 换脸");

  if (missing.length) {
    showToast(`这些接口还没填完整：${missing.join("、")}`);
    return;
  }

  showToast("配置完整。下一步可把按钮接入真实 fetch 请求");
}

function setModelStatus(message, type = "") {
  const node = document.querySelector("#modelStatus");
  node.textContent = message;
  node.className = `model-status ${type}`.trim();
}

function getModelsEndpoint(endpoint) {
  const url = new URL(endpoint);
  const versionMatch = url.pathname.match(/^(.*?\/v\d+)(?:\/.*)?$/);
  url.pathname = versionMatch ? `${versionMatch[1]}/models` : "/v1/models";
  url.search = "";
  url.hash = "";
  return url.toString();
}

function getImageGenerationEndpoint(endpoint) {
  const url = new URL(endpoint);
  if (/\/images\/generations\/?$/i.test(url.pathname)) return url.toString();
  const versionMatch = url.pathname.match(/^(.*?\/v\d+)(?:\/.*)?$/);
  url.pathname = versionMatch ? `${versionMatch[1]}/images/generations` : "/v1/images/generations";
  url.search = "";
  url.hash = "";
  return url.toString();
}

function normalizeModelList(payload) {
  const raw = Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : [];
  return raw
    .map((item) => (typeof item === "string" ? item : item.id || item.name || item.model))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

async function fetchSiliconFlowModels() {
  const config = getApiConfig();
  const key = config.vlmKey || config.imageKey || config.faceKey;
  const endpoint = config.vlmEndpoint || SILICONFLOW_DEFAULTS.vlmEndpoint;
  if (!key) throw new Error("请先填写至少一个硅基流动 API Key，推荐填写文档解析 VLM 的 API Key。");

  const modelsEndpoint = getModelsEndpoint(endpoint);
  const response = await fetch(modelsEndpoint, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`模型列表接口请求失败：${response.status} ${text.slice(0, 240)}`);
  }

  const payload = await response.json();
  const models = normalizeModelList(payload);
  if (!models.length) throw new Error("模型列表返回为空，或返回格式不是 data[].id。");
  return { models, endpoint: modelsEndpoint };
}

function fillModelOptions(models) {
  const groups = {
    vlmModelOptions: models.filter((model) => /vl|vision|qwen|glm|intern|deepseek|moonshot/i.test(model)),
    coverModelOptions: models.filter((model) => /kolors|image|flux|sd|stable|wan|kandinsky|agnes|dall|seedream/i.test(model)),
    imageModelOptions: models.filter((model) => /kolors|image|flux|sd|stable|wan|kandinsky/i.test(model)),
    faceModelOptions: models.filter((model) => /image|edit|face|kolors|flux|wan|qwen/i.test(model)),
  };

  Object.entries(groups).forEach(([id, options]) => {
    const list = document.querySelector(`#${id}`);
    const source = options.length ? options : models;
    list.innerHTML = source.map((model) => `<option value="${model}"></option>`).join("");
  });
  renderFetchedModelList(models, groups);
}

function reportCurrentModels(models) {
  const config = getApiConfig();
  const current = [
    ["文档解析", config.vlmModel],
    ["封面生图", config.coverModel],
    ["生图", config.imageModel],
    ["换脸", config.faceModel],
  ].filter(([, model]) => model);

  const missing = current.filter(([, model]) => !models.includes(model));
  if (missing.length) {
    setModelStatus(
      `已拉取 ${models.length} 个模型；当前不可用或未出现在列表中：${missing.map(([label, model]) => `${label}(${model})`).join("、")}。请从输入框下拉候选里换一个模型。`,
      "warn",
    );
    return;
  }

  setModelStatus(`连通正常，已拉取 ${models.length} 个模型；当前填写的模型均在列表中。`, "ok");
}

function renderFetchedModelList(models, groups = {}) {
  const panel = document.querySelector("#modelListContent");
  if (!panel) return;
  const renderGroup = (title, list) => {
    const source = list?.length ? list : models.slice(0, 18);
    return `
      <section>
        <h4>${title}</h4>
        <div class="model-chip-list">
          ${source
            .slice(0, 36)
            .map((model) => `<button class="model-chip" type="button" data-model="${model}" title="${model}">${model}</button>`)
            .join("")}
        </div>
      </section>
    `;
  };
  panel.innerHTML = `
    ${renderGroup("文档解析候选", groups.vlmModelOptions || [])}
    ${renderGroup("封面/生图候选", groups.coverModelOptions || groups.imageModelOptions || [])}
    ${renderGroup("换脸候选", groups.faceModelOptions || [])}
  `;
  panel.querySelectorAll(".model-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const model = chip.dataset.model;
      const config = getApiConfig();
      if (/vl|vision|qwen|glm|intern|deepseek|moonshot/i.test(model)) apiFields.vlmModel.value = model;
      if (/image|kolors|flux|sd|stable|wan|kandinsky|agnes|dall|seedream/i.test(model)) {
        apiFields.coverModel.value = model;
        apiFields.imageModel.value = model;
      }
      if (/edit|face|qwen|image|kolors|flux|wan/i.test(model)) apiFields.faceModel.value = config.faceModel || model;
      showToast(`已填入模型：${model}`);
    });
  });
}

async function fetchModelsIntoInputs() {
  setModelStatus("正在连接硅基流动并拉取模型列表...");
  try {
    const { models, endpoint } = await fetchSiliconFlowModels();
    fillModelOptions(models);
    reportCurrentModels(models);
    showToast(`已从 ${endpoint} 拉取模型列表`);
  } catch (error) {
    const message =
      error instanceof TypeError && /fetch/i.test(error.message)
        ? "模型列表请求被浏览器拦截或网络不可达，可能是 CORS 限制。正式使用建议通过后端代理调用硅基流动。"
        : error.message;
    setModelStatus(message, "error");
    showToast(message);
  }
}

async function pingApiConnection() {
  setModelStatus("正在测试硅基流动连通性...");
  try {
    const { models } = await fetchSiliconFlowModels();
    fillModelOptions(models);
    reportCurrentModels(models);
    showToast("硅基流动连通测试通过");
  } catch (error) {
    const message =
      error instanceof TypeError && /fetch/i.test(error.message)
        ? "连通测试失败：浏览器可能被 CORS 拦截，建议改用后端代理。"
        : `连通测试失败：${error.message}`;
    setModelStatus(message, "error");
    showToast(message);
  }
}
function setFileStatus(html) {
  document.querySelector("#fileStatus").innerHTML = html;
}

function setParseOutput(data) {
  state.parsedData = data;
  document.querySelector("#parseJsonOutput").textContent = JSON.stringify(data, null, 2);
}

function mapParsedData(data) {
  if (!data || typeof data !== "object") return;

  const cover = data.cover || {};
  const features = cover.characterFeatures || {};
  coverPrompt.positive =
    cover.positivePrompt ||
    [
      features.setting,
      features.ethnicity,
      features.age ? `${features.age}岁以上成年角色` : "",
      features.head,
      features.clothing,
      features.expression,
      features.body,
      features.pose,
      features.background,
      data.style,
    ]
      .filter(Boolean)
      .join("，");
  coverPrompt.negative = cover.negativePrompt || coverPrompt.negative;

  const parsedR = Array.isArray(data.r7) ? data.r7 : [];
  r7Scenes.splice(
    0,
    r7Scenes.length,
    ...parsedR.map((item, index) => ({
      id: item.id || `R${index + 1}`,
      title: item.title || `R${index + 1}`,
      count: Number(item.count || item.generationCount || item.candidateCount || 4),
      scene: item.scene || "",
      pose: item.pose || item.action || "",
      clothing: item.clothing || "",
      content: composeSceneContent(item.title || `R${index + 1}`, item.scene || "", item.pose || item.action || "", item.clothing || ""),
    })),
  );

  const parsedSrSsr = Array.isArray(data.srSsr) ? data.srSsr : [];
  srScenes.splice(
    0,
    srScenes.length,
    ...parsedSrSsr.map((item, index) => {
      const type = item.level === "SSR" || String(item.id || "").startsWith("SSR") ? "SSR" : "SR";
      const id = item.id || (type === "SSR" ? "SSR1" : `SR${index + 1}`);
      const title = item.title || `${type} 垫图`;
      const scene = item.imageReferenceNotes || item.scene || "";
      const pose = item.referenceMode || "垫图换脸";
      const clothing = item.specialSmallTextRequirements || item.clothing || "";
      return {
        id,
        title,
        type,
        count: Number(item.count || item.generationCount || item.candidateCount || 4),
        scene,
        pose,
        clothing,
        content: composeSceneContent(title, scene, pose, clothing),
        referenceImageUrl: item.referenceImageUrl || "",
      };
    }),
  );
  assignReferenceImagesToSrSsr();
}

function assignReferenceImagesToSrSsr() {
  if (!state.documentImages.length || !srScenes.length) return;
  const firstSrImageIndex = state.documentImages.length > srScenes.length ? 1 : 0;
  srScenes.forEach((scene, index) => {
    if (!scene.referenceImageUrl) {
      scene.referenceImageUrl = state.documentImages[firstSrImageIndex + index]?.url || "";
    }
  });
}

async function readDroppedFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".docx")) return extractDocxPayload(file);
  if (name.endsWith(".txt") || name.endsWith(".md")) return { text: await file.text(), images: [] };
  if (name.endsWith(".pdf")) {
    throw new Error("当前纯前端原型暂未内置 PDF 文字抽取。请先用 DOCX 测试，或后续接后端 PDF 转图片/转文本服务。");
  }
  throw new Error("暂只支持 DOCX、TXT、MD；PDF 需要后续接后端解析。");
}

function findEndOfCentralDirectory(view) {
  for (let i = view.byteLength - 22; i >= Math.max(0, view.byteLength - 65557); i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) return i;
  }
  throw new Error("无法识别 DOCX 压缩结构。");
}

async function inflateRaw(bytes) {
  if (!("DecompressionStream" in window)) {
    throw new Error("当前浏览器不支持前端解压 DOCX，请改用新版 Chrome/Edge。");
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function extractZipEntry(buffer, targetName) {
  const view = new DataView(buffer);
  const eocd = findEndOfCentralDirectory(view);
  const totalEntries = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder("utf-8");

  for (let i = 0; i < totalEntries; i += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const compression = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const fileName = decoder.decode(new Uint8Array(buffer, offset + 46, fileNameLength));

    if (fileName === targetName) {
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const compressed = new Uint8Array(buffer, dataStart, compressedSize);
      if (compression === 0) return compressed;
      if (compression === 8) return inflateRaw(compressed);
      throw new Error(`DOCX 使用了暂不支持的压缩方式：${compression}`);
    }

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  throw new Error(`DOCX 中未找到 ${targetName}`);
}

async function extractZipEntries(buffer, predicate) {
  const view = new DataView(buffer);
  const eocd = findEndOfCentralDirectory(view);
  const totalEntries = view.getUint16(eocd + 10, true);
  let offset = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder("utf-8");
  const entries = [];

  for (let i = 0; i < totalEntries; i += 1) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const compression = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const fileNameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const fileName = decoder.decode(new Uint8Array(buffer, offset + 46, fileNameLength));

    if (predicate(fileName)) {
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const compressed = new Uint8Array(buffer, dataStart, compressedSize);
      let bytes;
      if (compression === 0) bytes = compressed;
      else if (compression === 8) bytes = await inflateRaw(compressed);
      else throw new Error(`DOCX 使用了暂不支持的压缩方式：${compression}`);
      entries.push({ name: fileName, bytes });
    }

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function xmlToText(xml) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xml, "application/xml");
  const paragraphs = [...doc.getElementsByTagName("w:p")];
  return paragraphs
    .map((paragraph) =>
      [...paragraph.getElementsByTagName("w:t")]
        .map((node) => node.textContent || "")
        .join(""),
    )
    .filter(Boolean)
    .join("\n");
}

function mimeFromName(name) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".webp")) return "image/webp";
  return "application/octet-stream";
}

async function extractDocxPayload(file) {
  const buffer = await file.arrayBuffer();
  const documentXml = await extractZipEntry(buffer, "word/document.xml");
  const mediaEntries = await extractZipEntries(buffer, (name) => /^word\/media\/.+\.(png|jpe?g|gif|webp)$/i.test(name));
  return {
    text: xmlToText(new TextDecoder("utf-8").decode(documentXml)),
    images: mediaEntries.map((entry, index) => ({
      id: `doc-image-${index + 1}`,
      name: entry.name,
      url: URL.createObjectURL(new Blob([entry.bytes], { type: mimeFromName(entry.name) })),
    })),
  };
}

function parseJsonContent(content) {
  const cleaned = content
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

async function callVlmParser(documentText, fileName) {
  const config = getApiConfig();
  if (!config.vlmEndpoint || !config.vlmModel || !config.vlmKey) {
    throw new Error("请先在左侧 API 接口设置中填写文档解析 VLM 的接口地址、模型和 API Key。");
  }

  const response = await fetch(config.vlmEndpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.vlmKey}`,
    },
    body: JSON.stringify({
      model: config.vlmModel,
      temperature: 0.1,
      max_tokens: 4096,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: config.parsePrompt || DEFAULT_PARSE_PROMPT },
        {
          role: "user",
          content: `请解析以下角色图需求文档正文，并按 schema 输出 JSON。\n\n文件名：${fileName}\n\n文档正文：\n${documentText.slice(0, 28000)}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`VLM 接口请求失败：${response.status} ${errorText.slice(0, 300)}`);
  }

  const result = await response.json();
  const content = result.choices?.[0]?.message?.content;
  if (!content) throw new Error("VLM 返回中没有 choices[0].message.content。");
  return parseJsonContent(content);
}
function renderAnalysis() {
  const srCount = srScenes.filter((scene) => scene.type !== "SSR").length;
  const ssrCount = srScenes.filter((scene) => scene.type === "SSR").length;
  const sections = analysisSections.map((section, index) => {
    if (index === 1) {
      return {
        ...section,
        body: `解析出 ${r7Scenes.length} 个 R 场景的场景、动作、服装、表情与镜头需求；每个场景可自定义候选生成数量。`,
        facts: [
          ["数量", `${r7Scenes.length} 个场景`],
          ["依据", "封面图 + 场景提示词"],
          ["控制", "头部/身材一致"],
        ],
      };
    }
    if (index === 2) {
      return {
        ...section,
        body: `解析出 ${srCount} 个 SR 和 ${ssrCount} 个 SSR 垫图换脸场景；每个场景可自定义候选生成数量。`,
        facts: [
          ["数量", `SR${srCount} + SSR${ssrCount}`],
          ["方式", "垫图 + 换脸/风格迁移"],
          ["备注", "小字要求优先"],
        ],
      };
    }
    return section;
  });

  document.querySelector("#analysisGrid").innerHTML = sections
    .map(
      (section, index) => `
        <article class="analysis-card ${index === 0 ? "selected" : ""}">
          <span class="section-tag ${section.tone}">${section.tag}</span>
          <h3>${section.title}</h3>
          <p>${section.body}</p>
          <dl>
            ${section.facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("")}
          </dl>
        </article>
      `,
    )
    .join("");
}

function renderPromptPanel() {
  document.querySelector("#promptPanel").innerHTML = `
    <div>
      <label>封面反推提示词</label>
      <p>${coverPrompt.positive}</p>
    </div>
    <div>
      <label>负面提示词</label>
      <p>${coverPrompt.negative}</p>
    </div>
  `;
}

function getCoverCards() {
  const generated = coverCandidates.map((label, index) => ({
    id: `api-cover-${index + 1}`,
    label,
    title: `候选 ${index + 1}`,
    status: state.coverGenerated[index]?.imageUrl ? "已生成" : "可选",
    imageUrl: state.coverGenerated[index]?.imageUrl || "",
  }));
  const uploads = state.coverUploads.map((item, index) => ({
    id: item.id,
    label: item.name || `用户上传 ${index + 1}`,
    title: `上传 ${index + 1}`,
    status: "用户上传",
    imageUrl: item.url,
  }));
  return [...generated, ...uploads];
}

function makeCoverCards() {
  document.querySelector("#coverGrid").innerHTML = getCoverCards()
    .map(
      (item) => `
        <button class="candidate" data-cover="${item.label}" data-cover-id="${item.id}">
          <div class="image-frame ${item.imageUrl ? "has-image" : ""}">
            ${item.imageUrl ? `<img src="${item.imageUrl}" alt="${item.label}" />` : `<span>${item.label}</span>`}
          </div>
          <div class="candidate-meta">
            <strong>${item.title}</strong>
            <span class="status">${item.status}</span>
          </div>
        </button>
      `,
    )
    .join("");

  document.querySelectorAll(".candidate").forEach((card) => {
    card.addEventListener("click", () => {
      if (!state.parsed) return;
      selected.cover = card.dataset.cover;
      selected.coverImageUrl = getCoverCards().find((item) => item.id === card.dataset.coverId)?.imageUrl || "";
      document.querySelectorAll(".candidate").forEach((item) => item.classList.remove("selected"));
      card.classList.add("selected");
      renderConfirm();
      showToast(`已选择 ${selected.cover} 作为角色基准`);
    });
  });
}

function addCoverUploads(files) {
  const images = Array.from(files || []).filter((file) => file.type.startsWith("image/"));
  if (!images.length) {
    showToast("请选择图片文件上传");
    return;
  }
  images.forEach((file) => {
    state.coverUploads.push({
      id: `upload-cover-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: file.name.replace(/\.[^.]+$/, ""),
      url: URL.createObjectURL(file),
    });
  });
  makeCoverCards();
  showToast(`已上传 ${images.length} 张封面图`);
}

function extractImageUrlsFromGeneration(payload) {
  const list = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload?.images)
      ? payload.images
      : Array.isArray(payload)
        ? payload
        : [];
  return list
    .map((item) => {
      if (typeof item === "string") return item;
      if (item.url) return item.url;
      if (item.image_url) return item.image_url;
      if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
      if (item.base64) return `data:image/png;base64,${item.base64}`;
      return "";
    })
    .filter(Boolean)
    .slice(0, 4);
}

async function generateCoverImages() {
  if (!state.parsed) {
    showToast("请先解析文档，再生成封面图");
    return;
  }
  const config = getApiConfig();
  if (!config.coverEndpoint || !config.coverModel || !config.coverKey) {
    showToast("请先填写左侧「封面生图」接口地址、模型和 API Key");
    return;
  }

  const button = document.querySelector("#coverGenerateBtn");
  button.disabled = true;
  button.textContent = "生成中...";
  try {
    const endpoint = getImageGenerationEndpoint(config.coverEndpoint);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.coverKey}`,
      },
      body: JSON.stringify({
        model: config.coverModel,
        prompt: coverPrompt.positive,
        negative_prompt: coverPrompt.negative,
        n: 4,
        size: "1024x1024",
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`${response.status} ${text.slice(0, 240)}`);
    }

    const payload = await response.json();
    const urls = extractImageUrlsFromGeneration(payload);
    if (!urls.length) throw new Error("生图接口没有返回 data[].url 或 data[].b64_json。");
    state.coverGenerated = coverCandidates.map((label, index) => ({
      label,
      imageUrl: urls[index] || "",
    }));
    makeCoverCards();
    showToast(`已生成 ${urls.length} 张封面候选`);
  } catch (error) {
    showToast(`封面生成失败：${error.message}`);
  } finally {
    button.disabled = false;
    button.textContent = "API 生成";
  }
}

function normalizeCount(value) {
  return Math.min(12, Math.max(1, Number(value) || 4));
}

function composeSceneContent(title = "", scene = "", pose = "", clothing = "") {
  return [`标题：${title}`, `场景：${scene}`, `动作：${pose}`, `服装/特殊要求：${clothing}`].join("\n");
}

function parseSceneContent(value) {
  const lines = String(value || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  const read = (label) => {
    const line = lines.find((item) => item.startsWith(`${label}：`) || item.startsWith(`${label}:`));
    return line ? line.replace(new RegExp(`^${label}[：:]\\s*`), "") : "";
  };
  return {
    title: read("标题") || lines[0] || "",
    scene: read("场景"),
    pose: read("动作"),
    clothing: read("服装/特殊要求") || read("服装"),
  };
}

function sceneCard(scene, group) {
  const count = normalizeCount(scene.count);
  const content = scene.content || composeSceneContent(scene.title, scene.scene, scene.pose, scene.clothing);
  const isReferenceScene = group === "sr" || group === "ssr";
  return `
    <article class="scene-card">
      <div class="scene-copy">
        <span class="mini-label">${scene.id}</span>
        ${
          isReferenceScene
            ? `<div class="reference-panel">
                <label>垫图参考</label>
                <div class="reference-image">
                  ${
                    scene.referenceImageUrl
                      ? `<img src="${scene.referenceImageUrl}" alt="${scene.id} 垫图参考" />`
                      : `<span>未从文档匹配到参考图</span>`
                  }
                </div>
                <div class="reference-actions">
                  <button type="button" class="replace-reference-btn">添加/替换参考图</button>
                  <input type="file" accept="image/*" hidden class="reference-input" />
                </div>
              </div>`
            : ""
        }
        <textarea class="scene-content-editor" data-field="content" aria-label="${scene.id} 场景内容">${escapeHtml(content)}</textarea>
        <div class="scene-tools">
          <label class="quantity-control">
            生成数量
            <input type="number" min="1" max="12" step="1" data-field="count" value="${count}" aria-label="${scene.id} 生成数量" />
          </label>
        </div>
      </div>
      <div class="thumb-row" data-group="${group}" data-id="${scene.id}">
        ${Array.from({ length: count }, (_, index) => index + 1)
          .map(
            (n) => `<div class="thumb" role="button" tabindex="0" data-choice="${scene.id}-${n}" data-label="${scene.id} 候选 ${n}">
              <span class="thumb-label">${scene.id} 候选 ${n}</span>
              <button class="retry-thumb" type="button" aria-label="重新生成 ${scene.id} 候选 ${n}">重试</button>
            </div>`,
          )
          .join("")}
      </div>
    </article>
  `;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getSceneCollection(group) {
  if (group === "r7") return r7Scenes;
  if (group === "ssr") return srScenes.filter((scene) => scene.type === "SSR");
  return srScenes.filter((scene) => scene.type !== "SSR");
}

function findSceneById(group, id) {
  const source = group === "r7" ? r7Scenes : srScenes;
  return source.find((scene) => scene.id === id);
}

function makeSceneLists() {
  const srCount = srScenes.filter((scene) => scene.type !== "SSR").length;
  const ssrCount = srScenes.filter((scene) => scene.type === "SSR").length;
  document.querySelector("#rSectionTitle").textContent = `封面参图 + ${r7Scenes.length} 个 R 场景提示词`;
  document.querySelector("#batchRBtn").textContent = `批量生成 R${r7Scenes.length}`;

  document.querySelector("#r7List").innerHTML = r7Scenes.map((scene) => sceneCard(scene, "r7")).join("");
  document.querySelector("#srList").innerHTML = srScenes
    .map((scene) => sceneCard(scene, scene.type === "SSR" ? "ssr" : "sr"))
    .join("");

  document.querySelectorAll(".thumb-row").forEach((row) => {
    row.addEventListener("click", (event) => {
      if (!state.parsed) return;
      const retryButton = event.target.closest(".retry-thumb");
      if (retryButton) {
        const thumb = retryButton.closest(".thumb");
        retryCandidate(thumb);
        return;
      }

      const thumb = event.target.closest(".thumb");
      if (!thumb) return;

      const group = row.dataset.group;
      const id = row.dataset.id;
      selected[group][id] = thumb.dataset.choice;

      row.querySelectorAll(".thumb").forEach((item) => item.classList.remove("selected"));
      thumb.classList.add("selected");
      renderConfirm();
      showToast(`已选择 ${thumb.dataset.choice}`);
    });
  });

  document.querySelectorAll(".scene-card").forEach((card) => {
    const row = card.querySelector(".thumb-row");
    const group = row.dataset.group;
    const id = row.dataset.id;
    const scene = findSceneById(group, id);
    if (!scene) return;

    card.querySelectorAll("[data-field]").forEach((input) => {
      input.addEventListener("input", () => {
        const field = input.dataset.field;
        if (field === "count") {
          scene.count = normalizeCount(input.value);
          delete selected[group][id];
          makeSceneLists();
          renderConfirm();
          return;
        }
        if (field === "content") {
          scene.content = input.value;
          Object.assign(scene, parseSceneContent(input.value));
          return;
        }
        scene[field] = input.value;
      });
    });

    const replaceButton = card.querySelector(".replace-reference-btn");
    const fileInput = card.querySelector(".reference-input");
    if (replaceButton && fileInput) {
      replaceButton.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        if (scene.referenceImageUrl?.startsWith("blob:")) URL.revokeObjectURL(scene.referenceImageUrl);
        scene.referenceImageUrl = URL.createObjectURL(file);
        makeSceneLists();
        showToast(`${scene.id} 参考图已替换`);
      });
    }
  });
}

function retryCandidate(thumb) {
  if (!thumb) return;
  thumb.classList.add("retrying");
  showToast(`正在重新生成 ${thumb.dataset.choice}`);
  window.setTimeout(() => {
    thumb.classList.remove("retrying");
    showToast(`${thumb.dataset.choice} 已重新生成（当前为前端模拟）`);
  }, 900);
}

function renderSlots(container, ids, group) {
  container.innerHTML = ids
    .map((id) => {
      const value = selected[group][id];
      return `<div class="mini-slot ${value ? "filled" : ""}">${value || id}</div>`;
    })
    .join("");
}

function renderConfirm() {
  const coverSlot = document.querySelector("#slot-cover");
  coverSlot.textContent = selected.cover || "等待选择封面图";
  coverSlot.classList.toggle("filled", Boolean(selected.cover));

  const srIds = srScenes.filter((scene) => scene.type !== "SSR").map((scene) => scene.id);
  const ssrIds = srScenes.filter((scene) => scene.type === "SSR").map((scene) => scene.id);
  document.querySelector("#slot-r7").closest(".confirm-group").querySelector("h3").textContent = `R ${r7Scenes.length}`;
  document.querySelector("#slot-sr").closest(".confirm-group").querySelector("h3").textContent = `SR ${srIds.length}`;
  document.querySelector("#slot-ssr").closest(".confirm-group").querySelector("h3").textContent = `SSR ${ssrIds.length}`;
  renderSlots(document.querySelector("#slot-r7"), r7Scenes.map((scene) => scene.id), "r7");
  renderSlots(document.querySelector("#slot-sr"), srIds, "sr");
  renderSlots(document.querySelector("#slot-ssr"), ssrIds, "ssr");

  const count =
    Number(Boolean(selected.cover)) +
    Object.keys(selected.r7).length +
    Object.keys(selected.sr).length +
    Object.keys(selected.ssr).length;

  const total = 1 + r7Scenes.length + srIds.length + ssrIds.length;
  document.querySelector("#progressText").textContent = `${count} / ${total}`;
  document.querySelector("#progressBar").style.width = `${(count / total) * 100}%`;
}

function resetSelections() {
  selected.cover = null;
  selected.r7 = {};
  selected.sr = {};
  selected.ssr = {};
  document.querySelectorAll(".selected").forEach((node) => node.classList.remove("selected"));
  document.querySelector(".analysis-card")?.classList.add("selected");
  renderConfirm();
  showToast("已重置全部选择");
}

function exportManifest() {
  const manifest = {
    projectId: "157",
    parsed: state.parsed,
    api: getApiConfig({ maskKeys: true }),
    cover: selected.cover,
    r7: selected.r7,
    sr: selected.sr,
    ssr: selected.ssr,
    exportItems: ["原图未压缩包", "确认清单 JSON", "Prompt 与生成参数记录"],
  };
  console.log("导出确认清单", manifest);
  showToast("确认清单已输出到控制台，后续可接入下载接口");
}

async function handleFile(file) {
  state.currentFile = file;
  setFileStatus(`<strong>${file.name}</strong> 已载入，正在抽取正文...`);

  try {
    const payload = await readDroppedFile(file);
    const text = payload.text || "";
    state.documentImages = payload.images || [];
    if (!text.trim()) throw new Error("没有从文件中抽取到可解析正文。");
    setFileStatus(
      `<strong>${file.name}</strong> 正文抽取完成，约 ${text.length.toLocaleString()} 字，参考图 ${state.documentImages.length} 张，正在调用 VLM 解析...`,
    );

    const parsed = await callVlmParser(text, file.name);
    state.coverGenerated = [];
    state.coverUploads = [];
    mapParsedData(parsed);
    setParseOutput(parsed);
    renderAnalysis();
    renderPromptPanel();
    makeCoverCards();
    makeSceneLists();
    resetSelections();
    setParsed(true);
    setFileStatus(`<strong>${file.name}</strong> 解析完成。下方已输出结构化 JSON，并填充到封面/R7/SR/SSR 区域。`);
    showToast("文档解析完成，已填充三段内容");
    document.querySelector("#parseResult").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    console.error(error);
    const message =
      error instanceof TypeError && /fetch/i.test(error.message)
        ? "接口请求被浏览器拦截或网络不可达，可能是 CORS 限制。正式使用建议通过后端代理调用硅基流动。"
        : error.message;
    setFileStatus(`<strong>解析失败：</strong>${message}`);
    showToast(message);
  }
}

function analyzeDocument() {
  document.querySelector("#fileInput").click();
}

function bindNavigation() {
  document.querySelectorAll(".step").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".step").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      document.querySelector(`#${button.dataset.step}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function bindSidebarPin() {
  const pinButton = document.querySelector("#pinSidebarBtn");
  const pinHint = document.querySelector("#pinHint");

  pinButton.addEventListener("click", () => {
    pinHint.textContent = "固定侧栏";
    showToast("左侧面板已固定显示，可拖拽右边框调整宽度");
  });
}

function setSidebarWidth(width) {
  const next = Math.min(520, Math.max(260, width));
  document.documentElement.style.setProperty("--sidebar-width", `${next}px`);
  localStorage.setItem(SIDEBAR_WIDTH_KEY, String(next));
}

function loadSidebarWidth() {
  const saved = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
  if (saved) setSidebarWidth(saved);
}

function bindSidebarResize() {
  const resizer = document.querySelector("#sidebarResizer");
  let resizing = false;

  resizer.addEventListener("pointerdown", (event) => {
    resizing = true;
    document.body.classList.add("sidebar-resizing");
    resizer.setPointerCapture(event.pointerId);
  });

  resizer.addEventListener("pointermove", (event) => {
    if (!resizing) return;
    setSidebarWidth(event.clientX);
  });

  function stopResize() {
    if (!resizing) return;
    resizing = false;
    document.body.classList.remove("sidebar-resizing");
  }

  resizer.addEventListener("pointerup", stopResize);
  resizer.addEventListener("pointercancel", stopResize);
}

function bindApiSettings() {
  const toggle = document.querySelector("#settingsToggle");
  const panel = document.querySelector("#settingsPanel");

  toggle.addEventListener("click", () => {
    panel.classList.toggle("open");
  });

  document.querySelector("#saveApiBtn").addEventListener("click", saveApiConfig);
  document.querySelector("#testApiBtn").addEventListener("click", testApiConfig);
  document.querySelector("#presetSiliconFlowBtn").addEventListener("click", restoreSiliconFlowPreset);
  document.querySelector("#pingApiBtn").addEventListener("click", pingApiConnection);
  document.querySelector("#fetchModelsBtn").addEventListener("click", fetchModelsIntoInputs);
}

function bindCoverControls() {
  const uploadInput = document.querySelector("#coverUploadInput");
  const uploadButton = document.querySelector("#coverUploadBtn");
  const dropZone = document.querySelector("#coverDropZone");
  const generateButton = document.querySelector("#coverGenerateBtn");

  uploadButton.addEventListener("click", () => uploadInput.click());
  dropZone.addEventListener("click", () => uploadInput.click());
  generateButton.addEventListener("click", generateCoverImages);

  uploadInput.addEventListener("change", () => {
    addCoverUploads(uploadInput.files);
    uploadInput.value = "";
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.add("dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.remove("dragging");
    });
  });

  dropZone.addEventListener("drop", (event) => {
    addCoverUploads(event.dataTransfer?.files);
  });
}

function bindFileUpload() {
  const dropZone = document.querySelector(".upload-card");
  const fileInput = document.querySelector("#fileInput");

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) handleFile(file);
    fileInput.value = "";
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.add("dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.remove("dragging");
    });
  });

  dropZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });
}

function bindCopyJson() {
  document.querySelector("#copyJsonBtn").addEventListener("click", async () => {
    if (!state.parsedData) {
      showToast("暂无可复制的解析 JSON");
      return;
    }
    await navigator.clipboard.writeText(JSON.stringify(state.parsedData, null, 2));
    showToast("解析 JSON 已复制");
  });
}

document.querySelector("#analyzeBtn").addEventListener("click", analyzeDocument);
document.querySelector("#resetBtn").addEventListener("click", resetSelections);
document.querySelector("#exportBtn").addEventListener("click", exportManifest);

loadApiConfig();
loadSidebarWidth();
renderAnalysis();
renderPromptPanel();
makeCoverCards();
makeSceneLists();
renderConfirm();
bindNavigation();
bindSidebarPin();
bindSidebarResize();
bindApiSettings();
bindCoverControls();
bindFileUpload();
bindCopyJson();
setParsed(false);
