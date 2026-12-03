import { BaseTable, type TableColumn } from "@common/components/BaseTable";
import { NoticeDetailModal } from "@common/components/NoticeDetailModal";
import { Pagination } from "@common/components/Pagination";
import { TableBlock } from "@common/components/TableBlock";
import { TableEmptyState } from "@common/components/TableEmptyState";
import { usePagedNav } from "@common/hooks/usePagedNav";
import { getBoard, getNoticeDetail, markRead } from "@common/services/notificationService";
import { useThemeStore } from "@common/stores/themeStore";
import type { BoardItem, NoticeDetail } from "@common/types/notification";
import { useCallback, useMemo, useState } from "react";

/** 포털 첫 화면에 들어가므로 한 페이지 줄 수를 고정한다 */
const PAGE_SIZE = 8;

/** undefined=전체, 2=공지사항, 1=업데이트 내용 */
const FILTERS: ReadonlyArray<{ kind: number | undefined; label: string }> = [
  { kind: undefined, label: "전체" },
  { kind: 2, label: "공지사항" },
  { kind: 1, label: "업데이트 내용" },
];

/** 포털 첫 화면 공지사항 게시판 — 나에게 온 공지사항·업데이트 내용 전체(기간 제한 없음). 글쓰기는 관리자 앱 "공지" */
export function NoticeBoard() {
  const { theme } = useThemeStore();
  const [kind, setKind] = useState<number | undefined>(undefined);
  const [detail, setDetail] = useState<NoticeDetail | null>(null);
  const [missing, setMissing] = useState(false);
  // 이 화면에서 읽은 글 — 목록을 다시 받지 않고 굵은 글씨만 푼다
  const [readHere, setReadHere] = useState<Set<number>>(new Set());

  const fetcher = useCallback(
    (cursor: string | undefined, snapshotIdx: number | undefined, size: number) => getBoard(kind, cursor, snapshotIdx, size),
    [kind],
  );
  const nav = usePagedNav<BoardItem>({ fetcher, size: PAGE_SIZE, deps: [kind] });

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
    return [
      { key: "kind", label: "구분", width: "120px", render: (n) => (n.kind === 1 ? "업데이트" : "공지") },
      {
        key: "title",
        label: "제목",
        render: (n) => <span style={{ fontWeight: unread(n) ? 600 : 400 }}>{n.title}</span>,
      },
      { key: "app_name", label: "앱", width: "160px", render: (n) => n.app_name ?? "-" },
      { key: "created_at", label: "작성일", width: "200px", render: (n) => new Date(n.created_at).toLocaleString() },
    ];
  }, [readHere]);

  const tab = (active: boolean) => ({
    padding: "6px 14px",
    borderRadius: theme.radius.sm,
    border: `1px solid ${active ? theme.colors.primary : theme.colors.border}`,
    background: active ? theme.colors.primary : theme.colors.surface,
    color: active ? "#fff" : theme.colors.text,
    cursor: "pointer",
    fontSize: theme.fontSize.sm,
  });

  return (
    <section id="notices" style={{ width: "100%", maxWidth: "1078px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <h2 style={{ margin: "0 12px 0 0", fontSize: theme.fontSize.lg, color: theme.colors.text }}>공지사항</h2>
        {FILTERS.map((f) => (
          <button key={f.label} type="button" style={tab(kind === f.kind)} onClick={() => setKind(f.kind)}>
            {f.label}
          </button>
        ))}
      </div>
      <TableBlock>
        <BaseTable items={nav.items} columns={columns} rowKey={(n) => n.idx} onRowClick={open} />
        {nav.loading && nav.items.length === 0 && <TableEmptyState>로딩 중...</TableEmptyState>}
        {!nav.loading && nav.items.length === 0 && <TableEmptyState>받은 글이 없습니다.</TableEmptyState>}
        <div style={{ marginTop: "auto" }}>
          <Pagination
            page={nav.page}
            totalPages={nav.totalPages}
            total={nav.total}
            hasPrev={nav.hasPrev}
            hasNext={nav.hasNext}
            onPrev={nav.prev}
            onNext={nav.next}
            loading={nav.loading}
          />
        </div>
      </TableBlock>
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
