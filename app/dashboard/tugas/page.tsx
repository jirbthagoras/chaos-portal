import { getCourses, getProgressFor, getTasks } from "@/lib/queries";
import { requireDashboardUser } from "@/lib/auth";
import { canManageCourse } from "@/lib/roles";
import { deleteTaskAction, setProgressAction } from "@/lib/actions/tasks";
import { TaskComposer } from "@/components/dashboard/task-composer";
import { TaskEditForm } from "@/components/dashboard/task-edit-form";
import { Badge, Button, Card, EmptyState, Icon, SectionHeading, StatCard } from "@/components/ui";
import { deadlineState, formatDate } from "@/lib/utils";

const statuses = [
  { value: "belum", label: "Belum", tone: "neutral" as const },
  { value: "on-progres", label: "Progres", tone: "yellow" as const },
  { value: "sudah", label: "Selesai", tone: "lime" as const },
];

export default async function TasksPage() {
  const user = await requireDashboardUser();
  const [tasks, progress, courses] = await Promise.all([
    Promise.resolve(getTasks()),
    Promise.resolve(getProgressFor(user.id)),
    Promise.resolve(getCourses()),
  ]);

  const progressMap = new Map(progress.map((item) => [item.taskId, item.status]));
  const manageable = courses.filter((course) => canManageCourse(user, course.id));
  const done = tasks.filter((task) => progressMap.get(task.id) === "sudah").length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <SectionHeading
        eyebrow="TRACKER // TUGAS"
        title="Pelacak Tugas"
        description="Tandai status pribadimu untuk setiap tugas. Status hanya terlihat olehmu."
      />

      <section className="grid grid-cols-3 gap-gutter-md">
        <StatCard label="Total" value={tasks.length} />
        <StatCard label="Selesai" value={done} tone="lime" />
        <StatCard label="Tersisa" value={tasks.length - done} tone="coral" />
      </section>

      {manageable.length > 0 ? (
        <TaskComposer courses={manageable.map((course) => ({ id: course.id, name: course.name }))} />
      ) : null}

      {tasks.length === 0 ? (
        <EmptyState title="Belum ada tugas" description="Tugas baru akan muncul di sini." />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {tasks.map((task) => {
            const state = deadlineState(task.deadline);
            const status = progressMap.get(task.id) ?? "belum";
            const canEdit = Boolean(task.courseId && canManageCourse(user, task.courseId));
            return (
              <Card key={task.id} className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="cyan">{task.courseName || "Mata Kuliah"}</Badge>
                      <Badge tone={state.state === "overdue" ? "coral" : state.state === "soon" ? "yellow" : "lime"}>
                        {state.label}
                      </Badge>
                      <Badge tone={statuses.find((item) => item.value === status)?.tone ?? "neutral"}>
                        {statuses.find((item) => item.value === status)?.label}
                      </Badge>
                    </div>
                    <h2 className="font-headline text-title-lg text-ink">{task.title}</h2>
                    <p className="font-body text-body-sm text-muted">
                      Kumpul di: {task.submittedAt} · Deadline {formatDate(task.deadline, true)}
                    </p>
                  </div>
                  {canEdit ? (
                    <form action={deleteTaskAction}>
                      <input type="hidden" name="id" value={task.id} />
                      <Button type="submit" size="sm" variant="coral">
                        <Icon name="delete" className="text-[16px]" /> Hapus
                      </Button>
                    </form>
                  ) : null}
                </div>

                <p className="font-body text-body-md text-ink whitespace-pre-line">{task.description}</p>

                <div className="border-t-2 border-ink pt-gutter-md flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-label text-label-sm text-muted uppercase mr-2">
                    Status saya:
                  </span>
                  {statuses.map((item) => (
                    <form key={item.value} action={setProgressAction}>
                      <input type="hidden" name="taskId" value={task.id} />
                      <input type="hidden" name="status" value={item.value} />
                      <Button
                        type="submit"
                        size="sm"
                        variant={
                          status === item.value
                            ? item.value === "sudah"
                              ? "lime"
                              : item.value === "on-progres"
                                ? "yellow"
                                : "dark"
                            : "outline"
                        }
                      >
                        {item.label}
                      </Button>
                    </form>
                  ))}
                </div>

                {canEdit ? (
                  <TaskEditForm
                    task={{
                      id: task.id,
                      title: task.title,
                      courseId: task.courseId,
                      submittedAt: task.submittedAt,
                      deadline: task.deadline,
                      description: task.description,
                    }}
                    courses={manageable.map((course) => ({ id: course.id, name: course.name }))}
                  />
                ) : null}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
