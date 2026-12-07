import type {
  SidebarGroupItem,
  SidebarItem,
  SidebarLinkItem,
} from "@cloudflare/nimbus-docs/types";

export function normalizeSlug(slug: string): string {
  const clean = slug.replace(/\/$/, "");
  return clean || "/";
}

function link(
  label: string,
  href: string,
  order: number,
  currentSlug: string,
): SidebarLinkItem {
  return {
    type: "link",
    label,
    href,
    order,
    isCurrent: normalizeSlug(currentSlug) === normalizeSlug(href),
  };
}

function group(
  label: string,
  order: number,
  children: SidebarItem[],
  opts?: {
    collapsed?: boolean;
    indexHref?: string;
    currentSlug?: string;
  },
): SidebarGroupItem {
  const current = opts?.currentSlug ? normalizeSlug(opts.currentSlug) : "";
  const indexHref = opts?.indexHref;
  return {
    type: "group",
    label,
    order,
    collapsed: opts?.collapsed,
    indexHref,
    indexIsCurrent:
      indexHref && current ? normalizeSlug(indexHref) === current : undefined,
    children,
  };
}

/**
 * Single source of truth for the 5-group vx3 documentation sidebar
 * across English (`/`) and Japanese (`/ja/`).
 */
export function getVxSidebar(
  locale: "en" | "ja",
  currentSlug: string,
): SidebarItem[] {
  const isJa = locale === "ja";
  const p = isJa ? "/ja" : "";
  const cur = normalizeSlug(currentSlug);

  // 1. Getting Started / はじめに
  const gettingStarted = group(
    isJa ? "はじめに" : "Getting Started",
    1,
    [
      link(isJa ? "概要" : "Introduction", `${p}/intro`, 1, cur),
      link(isJa ? "はじめかた" : "Getting Started", `${p}/getting-started`, 2, cur),
      link(isJa ? "なぜ vx3 なのか？" : "Why vx3?", `${p}/why-vx3`, 3, cur),
      link(
        isJa ? "ローカル RPC と MetaMask 連携" : "Local RPC & MetaMask",
        `${p}/local-rpc-metamask`,
        4,
        cur,
      ),
      link(
        isJa ? "設定ファイル (vx.config.js)" : "Configuration (vx.config.js)",
        `${p}/vx-config`,
        5,
        cur,
      ),
    ],
    { collapsed: false },
  );

  // 2. Practical Guides / 実践ガイド
  const guides = group(
    isJa ? "実践ガイド" : "Guides",
    2,
    [
      link(isJa ? "NFT ミント" : "NFT Minting", `${p}/guides/nft`, 2, cur),
      link(
        isJa ? "支払い・送金" : "Payments & Transfers",
        `${p}/guides/payments`,
        3,
        cur,
      ),
      link(
        isJa ? "ウォレット連携" : "Wallet Integration",
        `${p}/guides/wallets`,
        4,
        cur,
      ),
      link(
        isJa ? "サンプル Web アプリ構築" : "Build a Sample Web App",
        `${p}/guides/sample-dapp`,
        5,
        cur,
      ),
    ],
    {
      collapsed: false,
      indexHref: `${p}/guides`,
      currentSlug: cur,
    },
  );

  // 3. CLI Commands / CLI コマンド
  const compileAndMiscChildren: SidebarItem[] = [
    link("compile", `${p}/commands/compile`, 1, cur),
    ...(isJa ? [] : [link("nft", "/commands/nft", 2, cur)]),
    link(
      isJa ? "その他 (sol / info / help)" : "Misc (sol / info / help)",
      `${p}/commands/misc`,
      3,
      cur,
    ),
  ];

  const commands = group(
    isJa ? "CLI コマンド" : "CLI Commands",
    3,
    [
      group(
        isJa ? "プロジェクト作成・セットアップ" : "Project & Setup",
        2,
        [
          link("init / create", `${p}/commands/project`, 1, cur),
          link("setup", `${p}/commands/setup`, 2, cur),
          link("generate", `${p}/commands/generate`, 3, cur),
        ],
        { collapsed: true },
      ),
      group(
        isJa ? "開発サーバー" : "Dev Servers",
        3,
        [
          link("api", `${p}/commands/api-server`, 1, cur),
          link("dash", `${p}/commands/dashboard`, 2, cur),
        ],
        { collapsed: true },
      ),
      group(
        isJa ? "RPC・ガス・送金・IPFS" : "RPC, Gas, Pay & IPFS",
        4,
        [
          link("rpc", `${p}/commands/rpc`, 1, cur),
          link("gas", `${p}/commands/gas`, 2, cur),
          link("pay", `${p}/commands/pay`, 3, cur),
          link("ipfs", `${p}/commands/ipfs`, 4, cur),
        ],
        { collapsed: true },
      ),
      group(
        isJa ? "コンパイル・その他" : "Compile & Misc",
        5,
        compileAndMiscChildren,
        { collapsed: true },
      ),
    ],
    {
      indexHref: `${p}/commands`,
      currentSlug: cur,
    },
  );

  // 4. SDK & UI
  const sdk = group(
    "SDK & UI",
    4,
    [
      link(isJa ? "API 概要" : "API Overview", `${p}/api`, 1, cur),
      link(isJa ? "SDK の基本" : "SDK Basics", `${p}/api/sdk-basics`, 2, cur),
      link(isJa ? "支払い API" : "Payments API", `${p}/api/payments`, 3, cur),
      link(
        isJa ? "NFT ミント API" : "NFT Minting API",
        `${p}/api/nft-minting`,
        4,
        cur,
      ),
      link(
        isJa ? "React フック & API" : "React Hooks & API",
        `${p}/api/react-components`,
        5,
        cur,
      ),
      link(
        isJa ? "コンポーネント概要" : "Components Overview",
        `${p}/components`,
        6,
        cur,
      ),
      link(
        isJa ? "React コンポーネント" : "React Components",
        `${p}/components/react`,
        7,
        cur,
      ),
      link(
        isJa ? "Vue 3 コンポーネント" : "Vue 3 Components",
        `${p}/components/vue`,
        8,
        cur,
      ),
    ],
    {},
  );

  // 5. Compiler & Ecosystem / コンパイラ & エコシステム
  const compilerAndEcosystem = group(
    isJa ? "コンパイラ & エコシステム" : "Compiler & Ecosystem",
    5,
    [
      link(
        isJa ? "VXC コンパイラ概要" : "VXC Compiler Overview",
        `${p}/compiler`,
        1,
        cur,
      ),
      link(
        isJa ? "CLI と設定" : "CLI & Configuration",
        `${p}/compiler/cli-and-config`,
        2,
        cur,
      ),
      link(
        isJa ? "プログラマティック API" : "Programmatic API",
        `${p}/compiler/programmatic-api`,
        3,
        cur,
      ),
      link(
        isJa ? "キャッシュ・Solc 管理・型生成" : "Cache, Solc & Typegen",
        `${p}/compiler/advanced`,
        4,
        cur,
      ),
      link("Agent Skills (vx-skill)", `${p}/skills`, 5, cur),
      group(
        isJa ? "暗号資産規制ガイド" : "Crypto Regulations",
        6,
        [
          link(isJa ? "日本" : "Japan", `${p}/legal/japan`, 1, cur),
          link(isJa ? "欧州 (EU)" : "EU", `${p}/legal/eu`, 2, cur),
          link(isJa ? "米国 (US)" : "US", `${p}/legal/us`, 3, cur),
        ],
        {
          collapsed: true,
          indexHref: `${p}/legal`,
          currentSlug: cur,
        },
      ),
      link(
        isJa ? "テスト中の機能 (Preview)" : "Preview Features",
        `${p}/preview`,
        7,
        cur,
      ),
    ],
    {},
  );

  return [gettingStarted, guides, commands, sdk, compilerAndEcosystem];
}
