import {
  getAnnouncementsWithAuthors,
  getCommentsWithAuthors,
} from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import {
  canDeleteAnnouncement,
  canEditAnnouncement,
  canManageAnnouncements,
  canPinAnnouncement,
  getAnnouncementCategories,
  roleLabel,
} from "@/lib/roles";
import {
  deleteAnnouncementAction,
  deleteCommentAction,
  togglePinAction,
} from "@/lib/actions/announcements";
import { AnnouncementComposer } from "@/components/dashboard/announcement-composer";
import { AnnouncementEditForm } from "@/components/dashboard/announcement-edit-form";
import { CommentForm } from "@/components/dashboard/comment-form";
import { Badge, Button, Card, EmptyState, Icon, SectionHeading, announcementTone } from "@/components/ui";
import { relativeTime } from "@/lib/utils";

export default async function AnnouncementsPage() {
  const user = await requireDashboardUser();
  const [announcements, comments] = await Promise.all([
    Promise.resolve(getAnnouncementsWithAuthors()),
    Promise.resolve(getCommentsWithAuthors()),
  ]);
  const canManage = canManageAnnouncements(user);
  const categories = getAnnouncementCategories(user);
  const canPin = canPinAnnouncement(user);

  const commentsByAnnouncement = new Map<string, typeof comments>();
  for (const comment of comments) {
    const list = commentsByAnnouncement.get(comment.announcementId) ?? [];
    list.push(comment);
    commentsByAnnouncement.set(comment.announcementId, list);
  }

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="FORUM // KELAS"
        title="Pengumuman"
        description="Informasi resmi pengurus kelas TI-1C. Pengumuman penting akan di-pin di atas."
        action={<Badge tone="cyan">{announcements.length} posting</Badge>}
      />

      {canManage ? <AnnouncementComposer categories={categories} /> : null}

      {announcements.length === 0 ? (
        <EmptyState title="Belum ada pengumuman" description="Forum masih sepi. Cek lagi nanti." />
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {announcements.map((announcement) => {
            const list = commentsByAnnouncement.get(announcement.id) ?? [];
            const topLevel = list.filter((comment) => comment.parentCommentId === null);
            const editable = canEditAnnouncement(user, announcement.authorId);
            const deletable = canDeleteAnnouncement(user, announcement.authorId);
            const showActions = canPin || deletable;
            return (
              <Card key={announcement.id} className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {announcement.isPinned ? <Badge tone="dark">PINNED</Badge> : null}
                      <Badge tone={announcementTone(announcement.category)}>
                        {announcement.category}
                      </Badge>
                      <span className="font-label text-label-sm text-muted uppercase">
                        {announcement.authorNickname ?? "Sistem"} ·{" "}
                        {roleLabel(announcement.authorRole ?? "user")} ·{" "}
                        {relativeTime(announcement.createdAt)}
                      </span>
                    </div>
                    <h2 className="font-headline text-headline-md text-ink">{announcement.title}</h2>
                  </div>
                  {showActions ? (
                    <div className="flex items-center gap-gutter-sm">
                      {canPin ? (
                        <form action={togglePinAction}>
                          <input type="hidden" name="id" value={announcement.id} />
                          <Button type="submit" size="sm" variant={announcement.isPinned ? "yellow" : "outline"}>
                            <Icon name="push_pin" className="text-[16px]" />
                            {announcement.isPinned ? "Lepas Pin" : "Pin"}
                          </Button>
                        </form>
                      ) : null}
                      {deletable ? (
                        <form action={deleteAnnouncementAction}>
                          <input type="hidden" name="id" value={announcement.id} />
                          <Button type="submit" size="sm" variant="coral">
                            <Icon name="delete" className="text-[16px]" /> Hapus
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <p className="font-body text-body-md text-ink whitespace-pre-line">{announcement.content}</p>

                {editable ? (
                  <AnnouncementEditForm
                    id={announcement.id}
                    title={announcement.title}
                    content={announcement.content}
                    category={announcement.category}
                    categories={categories}
                  />
                ) : null}

                <div className="border-t-2 border-ink pt-gutter-md flex flex-col gap-gutter-md">
                  <div className="flex items-center gap-2">
                    <Icon name="forum" className="text-[18px]" />
                    <span className="font-label text-label-md uppercase">{list.length} Komentar</span>
                  </div>

                  {topLevel.length > 0 ? (
                    <div className="flex flex-col gap-gutter-md">
                      {topLevel.map((comment) => {
                        const replies = list.filter(
                          (item) => item.parentCommentId === comment.id,
                        );
                        return (
                          <div key={comment.id} className="flex flex-col gap-2">
                            <div className="bg-surface-low border-2 border-ink rounded-sm p-gutter-sm flex flex-col gap-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-label text-label-sm text-ink uppercase">
                                  {comment.authorNickname ?? "Anonim"} · {relativeTime(comment.createdAt)}
                                </span>
                                {(comment.authorId === user.id || canManage) ? (
                                  <form action={deleteCommentAction}>
                                    <input type="hidden" name="id" value={comment.id} />
                                    <button
                                      type="submit"
                                      className="font-label text-label-sm text-error uppercase"
                                      aria-label="Hapus komentar"
                                    >
                                      Hapus
                                    </button>
                                  </form>
                                ) : null}
                              </div>
                              <p className="font-body text-body-sm text-ink">{comment.text}</p>
                            </div>

                            {replies.length > 0 ? (
                              <div className="ml-6 flex flex-col gap-2 border-l-4 border-ink/20 pl-gutter-md">
                                {replies.map((reply) => (
                                  <div
                                    key={reply.id}
                                    className="bg-surface-lowest border-2 border-ink rounded-sm p-gutter-sm"
                                  >
                                    <span className="font-label text-label-sm text-muted uppercase">
                                      {reply.authorNickname ?? "Anonim"} · {relativeTime(reply.createdAt)}
                                    </span>
                                    <p className="font-body text-body-sm text-ink">{reply.text}</p>
                                  </div>
                                ))}
                              </div>
                            ) : null}

                            <details className="ml-6">
                              <summary className="font-label text-label-sm text-primary uppercase cursor-pointer">
                                Balas
                              </summary>
                              <div className="mt-2">
                                <CommentForm
                                  announcementId={announcement.id}
                                  parentCommentId={comment.id}
                                  placeholder={`Balas ${comment.authorNickname ?? "anggota"}...`}
                                />
                              </div>
                            </details>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="font-body text-body-sm text-muted">Belum ada komentar.</p>
                  )}

                  <CommentForm announcementId={announcement.id} />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
