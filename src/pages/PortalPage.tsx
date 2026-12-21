import { AppLayout } from "@common/components/AppLayout";
import { ErrorBanner } from "@common/components/ErrorBanner";
import type { GuideConfig } from "@common/components/GuideTour";
import { useAppsStore } from "@common/stores/appsStore";
import { useThemeStore } from "@common/stores/themeStore";
import { hasAppAccess } from "@common/utils/appPath";
import type { ReactNode } from "react";
import { CardHead, NoticeBoard, TILE_COLS, appsCardHeight } from "../components/NoticeBoard";

interface PortalApp {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
}

// Lucide 24 격자 아이콘 (선 색은 칸 글자색을 따른다)
const renderBoxedIcon = (paths: ReactNode) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {paths}
  </svg>
);

const apps: PortalApp[] = [
  {
    title: "샘플",
    description: "샘플 조회 · 통계",
    href: "/sample/",
    icon: renderBoxedIcon(
      <>
        <path d="M14.5 2v17.5c0 1.4-1.1 2.5-2.5 2.5s-2.5-1.1-2.5-2.5V2" />
        <path d="M8.5 2h7" />
        <path d="M14.5 16h-5" />
      </>,
    ),
  },
  {
    title: "패턴",
    description: "패턴 관리",
    href: "/pattern/",
    icon: renderBoxedIcon(
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    ),
  },
  {
    title: "빌드",
    description: "연쇄 빌드 현황 · 의존 관계",
    href: "/build/",
    icon: renderBoxedIcon(
      <>
        <path d="m15 12-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9" />
        <path d="M17.64 15 22 10.64" />
        <path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91" />
      </>,
    ),
  },
  {
    title: "업데이트",
    description: "업데이트 관리",
    href: "/update/",
    icon: renderBoxedIcon(
      <>
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
        <path d="M3 21v-5h5" />
      </>,
    ),
  },
  {
    title: "서버",
    description: "서버 현황 · 관리",
    href: "/server/",
    icon: renderBoxedIcon(
      <>
        <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </>,
    ),
  },
  {
    title: "위협정보",
    description: "위협정보 조회",
    href: "/threat/",
    icon: renderBoxedIcon(
      <>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>,
    ),
  },
  {
    title: "전용 백신",
    description: "전용 백신 관리",
    href: "/vaccine/",
    icon: renderBoxedIcon(
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
    ),
  },
  {
    title: "문서 도서관",
    description: "문서 올리기 · 태그로 찾기 · 바로 보기",
    href: "/library/",
    icon: renderBoxedIcon(
      <>
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
        <path d="M8 7h8" />
        <path d="M8 11h6" />
      </>,
    ),
  },
  {
    title: "도구 배포",
    description: "도구 + 필요한 라이브러리 묶음 받기",
    href: "/tool/",
    icon: renderBoxedIcon(
      <>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </>,
    ),
  },
  {
    title: "관리자 설정",
    description: "회원 조회 · 승인 · 관리",
    href: "/admin/",
    icon: renderBoxedIcon(
      <>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>,
    ),
  },
];

const PORTAL_GUIDE: GuideConfig = {
  id: "portal/home@2",
  steps: [
    { target: "portal-apps", title: "앱 버튼", body: "내 권한으로 쓸 수 있는 앱만 보입니다. 누르면 그 앱으로 들어갑니다. 안 보이는 앱이 필요하면 관리자에게 권한을 요청하세요." },
    { target: "portal-notices", title: "공지사항", body: "나에게 온 공지입니다. 굵은 글씨는 아직 안 읽은 글이고, 누르면 본문이 열립니다." },
    { target: "portal-updates", title: "업데이트", body: "내가 쓰는 앱에서 바뀐 점입니다. 앱 칸에서 어느 앱 이야기인지 봅니다." },
  ],
};

/** 가로형 앱 단추 — 아이콘 · 이름 · 설명 한 줄 */
function AppTile({ app }: { app: PortalApp }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <a
      href={app.href}
      className="portal-tile"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        padding: "0 14px",
        height: "76px",
        boxSizing: "border-box",
        border: `1px solid ${c.border}`,
        borderRadius: theme.radius.md,
        background: c.surface,
        color: c.text,
        textDecoration: "none",
        minWidth: 0,
      }}
    >
      <span style={{ flex: "0 0 40px", height: "40px", borderRadius: theme.radius.md, background: c.primarySoft, color: c.primarySoftText, display: "grid", placeItems: "center" }}>{app.icon}</span>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1, lineHeight: 1.45 }}>
        <b style={{ fontSize: "14px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{app.title}</b>
        <span style={{ fontSize: "12px", color: c.textSecondary, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{app.description}</span>
      </span>
      <span aria-hidden style={{ color: c.textMuted, fontSize: "18px", lineHeight: 1 }}>›</span>
    </a>
  );
}

function CenterMessage({ title, hint }: { title: string; hint: string }) {
  const { theme } = useThemeStore();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", padding: "28px 16px", fontSize: theme.fontSize.base, color: theme.colors.text }}>
      {title}
      <span style={{ fontSize: theme.fontSize.sm, color: theme.colors.textMuted }}>{hint}</span>
    </div>
  );
}

export function PortalPage() {
  const { theme } = useThemeStore();
  const c = theme.colors;
  const { apps: accessibleApps, loaded, failed, fetchApps } = useAppsStore();
  const visibleApps = apps.filter((app) => hasAppAccess(accessibleApps, app.href));
  const tileRows = loaded && !failed && visibleApps.length > 0 ? Math.ceil(visibleApps.length / TILE_COLS) : 0;

  return (
    <AppLayout
      description="쓸 수 있는 앱으로 들어가고, 나에게 온 공지사항과 업데이트 소식을 봅니다."
      appName="포털"
      hideSidebar
      version={__APP_VERSION__}
      contentMaxWidth="none"
      // 앱 목록을 받은 뒤에 안내를 띄운다 (먼저 뜨면 앱 단추 묶음 크기를 0 으로 잰다)
      guide={loaded ? PORTAL_GUIDE : undefined}
    >
      <style>{`.portal-tile:hover{background:${c.primarySoft} !important;border-color:${c.primary} !important}`}</style>
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", flex: 1, minHeight: 0 }}>
        <section
          data-guide="portal-apps"
          style={{ flexShrink: 0, border: `1px solid ${c.border}`, borderRadius: theme.radius.lg, background: c.surface, overflow: "hidden" }}
        >
          <CardHead title="앱" hint={loaded && !failed && visibleApps.length > 0 ? `내 권한으로 쓸 수 있는 앱 ${visibleApps.length}개` : undefined} />
          {!loaded ? (
            <CenterMessage title="불러오는 중…" hint="내 권한으로 쓸 수 있는 앱을 확인하고 있습니다." />
          ) : failed ? (
            <>
              <ErrorBanner onRetry={() => void fetchApps()}>앱 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</ErrorBanner>
              <CenterMessage title="앱 단추를 그리지 못했습니다" hint="권한 문제가 아니라 서버 · 네트워크 문제입니다." />
            </>
          ) : visibleApps.length === 0 ? (
            <CenterMessage title="쓸 수 있는 앱이 없습니다" hint="필요한 앱은 관리자에게 권한을 요청하세요." />
          ) : (
            <div style={{ display: "grid", gap: "12px", padding: "16px", gridTemplateColumns: `repeat(${TILE_COLS}, minmax(0, 1fr))` }}>
              {visibleApps.map((app) => (
                <AppTile key={app.href} app={app} />
              ))}
            </div>
          )}
        </section>
        {/* 앱 단추 줄 수가 정해진 뒤 게시판 줄 수를 잰다 (줄 수가 바뀌면 다시 잼) */}
        <div key={tileRows} style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "16px" }}>
          <NoticeBoard kind={2} title="공지사항" hint="나에게 온 공지 · 안 읽은 글은 굵게" guide="portal-notices" appsHeight={appsCardHeight(tileRows)} />
          <NoticeBoard kind={1} title="업데이트" hint="내가 쓰는 앱에서 바뀐 점" guide="portal-updates" appsHeight={appsCardHeight(tileRows)} />
        </div>
      </div>
    </AppLayout>
  );
}
