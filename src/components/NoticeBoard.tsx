import { type TableColumn, TABLE_ROW_H, TABLE_THEAD_H } from "@common/components/BaseTable";
import { NoticeDetailModal } from "@common/components/NoticeDetailModal";
import { PagedTable } from "@common/components/PagedTable";
import { Chip } from "@common/components/StatusBadge";
import { LAYOUT, useFixedPageSize } from "@common/hooks/useFixedPageSize";
import { usePagedNav } from "@common/hooks/usePagedNav";
import { getBoard, getNoticeDetail, markRead } from "@common/services/notificationService";
import { useThemeStore } from "@common/stores/themeStore";
import type { BoardItem, NoticeDetail } from "@common/types/notification";
import { useCallback, useMemo, useState } from "react";

/** 앱 단추 한 줄에 놓는 개수 */
export const TILE_COLS = 5;
/** 카드 머리(제목 · 설명) 높이 */
const CARD_HEAD_H = 48;
const TILE_H = 76;
const TILE_GAP = 12;
const TILES_PAD_Y = 32;
/** 앱 안내 문구(불러오는 중 · 없음 · 오류) 자리 높이 */
const APPS_MESSAGE_H = 96;

/** 위 앱 카드 높이 — 게시판 줄 수 계산용 (tileRows 0 = 안내 문구) */
export function appsCardHeight(tileRows: number): number {
  const body = tileRows > 0 ? TILES_PAD_Y + tileRows * TILE_H + (tileRows - 1) * TILE_GAP : APPS_MESSAGE_H;
  return 2 + CARD_HEAD_H + body;
}

/** 카드 머리 — 제목 + 흐린 설명 */
export function CardHead({ title, hint }: { title: string; hint?: string }) {
  const { theme } = useThemeStore();
  const c = theme.colors;
  return (
    <div style={{ height: `${CARD_HEAD_H}px`, boxSizing: "border-box", display: "flex", alignItems: "center", gap: "10px", padding: "0 16px", borderBottom: `1px solid ${c.border}`, flexShrink: 0 }}>
      <h2 style={{ margin: 0, fontSize: theme.fontSize.base, fontWeight: 600, color: c.text }}>{title}</h2>
      {hint && <span style={{ fontSize: theme.fontSize.sm, color: c.textMuted }}>{hint}</span>}
    </div>
  );
}

const ymd = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

interface NoticeBoardProps {
  /** 2=공지사항, 1=업데이트 내용 */
  kind: 1 | 2;
  title: string;
  hint: string;
  guide: string;
  /** 위 앱 카드 높이 — 남는 높이만큼 줄 수를 정한다 */
  appsHeight: number;
}

/** 포털 첫 화면 게시판 한 칸 — 나에게 온 공지사항 또는 업데이트 내용 전체(기간 제한 없음). 글쓰기는 관리자 앱 "공지" */
export function NoticeBoard({ kind, title, hint, guide, appsHeight }: NoticeBoardProps) {
  const { theme } = useThemeStore();
  const [detail, setDetail] = useState<NoticeDetail | null>(null);
  const [missing, setMissing] = useState(false);
  // 이 화면에서 읽은 글 — 목록을 다시 받지 않고 굵은 글씨만 푼다
  const [readHere, setReadHere] = useState<Set<number>>(new Set());
  // 화면 높이에 맞춘 줄 수 — 앱 카드 · 사이 16 · 게시판 카드 머리 · 표 머리 · 쪽 넘김을 뺀다
  const size = useFixedPageSize({
    overhead:
      LAYOUT.HEADER_H + LAYOUT.FOOTER_H + LAYOUT.MAIN_PAD_Y + appsHeight + 16 + LAYOUT.TABLE_BLOCK_BORDER_Y + CARD_HEAD_H + TABLE_THEAD_H + LAYOUT.PAGINATION_H,
    rowHeight: TABLE_ROW_H,
  });

  const fetcher = useCallback(
    (cursor: string | undefined, snapshotIdx: number | undefined, n: number) => getBoard(kind, cursor, snapshotIdx, n),
    [kind],
  );
  const nav = usePagedNav<BoardItem>({ fetcher, size, deps: [kind] });

  const open = (item: BoardItem) => {
    if (!item.read && !readHere.has(item.idx)) {
      setReadHere((cur) => new Set(cur).add(item.idx));
      markRead([`notice:${item.idx}`]).catch(() => undefined);
    }
    getNoticeDetail(item.idx)
      .then(setDetail)
      .catch(() => setMissing(true));
  };

  const columns = useMemo<TableColumn<BoardItem>[]>(() => {
    const unread = (n: BoardItem) => !n.read && !readHere.has(n.idx);
    const cols: TableColumn<BoardItem>[] = [
      {
        key: "title",
        label: "제목",
        render: (n) => <span style={{ fontWeight: unread(n) ? 600 : 400 }}>{n.title}</span>,
      },
      {
        key: "created_at",
        label: "작성일",
        width: "120px",
        render: (n) => <span style={{ color: theme.colors.textSecondary, fontVariantNumeric: "tabular-nums" }}>{ymd(n.created_at)}</span>,
      },
    ];
    // 업데이트만 앱이 있다
    if (kind === 1) cols.unshift({ key: "app_name", label: "앱", width: "120px", render: (n) => (n.app_name ? <Chip>{n.app_name}</Chip> : <span style={{ color: theme.colors.textMuted }}>-</span>) });
    return cols;
  }, [readHere, kind, theme]);

  const upd = kind === 1;
  return (
    <section data-guide={guide} style={{ display: "flex", flexDirection: "column", minWidth: 0, minHeight: 0 }}>
      <PagedTable
        nav={nav}
        columns={columns}
        rowKey={(n) => n.idx}
        onRowClick={open}
        toolbar={<CardHead title={title} hint={hint} />}
        error={nav.error ? (upd ? "업데이트 소식을 불러오지 못했습니다." : "공지사항을 불러오지 못했습니다.") : null}
        onRetry={() => void nav.refresh()}
        empty={upd ? "받은 업데이트 소식이 없습니다" : "받은 공지가 없습니다"}
        emptyHint={upd ? "내가 쓰는 앱이 바뀌면 여기에 올라옵니다." : "새 공지가 오면 여기와 오른쪽 위 알림(종)에 같이 뜹니다."}
      />
      <NoticeDetailModal
        detail={detail}
        missing={missing}
        onClose={() => {
          setDetail(null);
          setMissing(false);
        }}
      />
    </section>
  );
}
